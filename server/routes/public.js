import fs from 'fs';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { getPool, isDatabaseConfigured, query } from '../config/db.js';
import { requireUser } from '../middleware/userAuth.js';
import {
  PLAN_CONFIG,
  buildLicenseBlock,
  generateLicenseKey,
  hashPassword,
  isValidEmail,
  normalizeEmail,
} from '../utils/license.js';
import { streamExeWithLicense } from '../utils/streamExe.js';

const router = express.Router();

const downloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Çok fazla indirme denemesi yaptınız. Lütfen birkaç dakika sonra tekrar deneyin.',
  },
});

function hasProductInstaller(p) {
  if (!p) return false;
  if (p.installer_storage === 'db') {
    return Boolean(p.installer_upload_id && Number(p.installer_chunk_count) > 0);
  }
  return Boolean(p.installer_path && fs.existsSync(p.installer_path));
}

function formatPublicProduct(p) {
  const planCfg = PLAN_CONFIG[p.default_plan] || PLAN_CONFIG.trial30;
  const hasInstaller = hasProductInstaller(p);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    features: p.features,
    version: p.version,
    category: p.category,
    platform: p.platform,
    badge: p.badge,
    is_featured: p.is_featured,
    has_licensing: p.has_licensing,
    sort_order: p.sort_order,
    default_plan: planCfg.plan,
    default_plan_label: planCfg.label,
    default_duration_days: planCfg.durationDays,
    installer_available: hasInstaller,
    installer_filename: p.installer_filename || null,
    installer_size: p.installer_size ? Number(p.installer_size) : null,
    installer_updated_at: p.installer_updated_at || null,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

router.get('/health', async (_req, res) => {
  const dbConfigured = isDatabaseConfigured();
  let dbConnected = false;

  if (dbConfigured) {
    try {
      await query('SELECT 1');
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  res.json({
    ok: true,
    brand: 'BNDEVS',
    dbConfigured,
    dbConnected,
    timestamp: new Date().toISOString(),
  });
});

// Aktif ürünlerin listesi
router.get('/products', async (_req, res, next) => {
  try {
    const productsResult = await query(`
      SELECT
        id, slug, name, tagline, description, features,
        version, category, platform, badge, is_featured,
        has_licensing, sort_order, default_plan,
        installer_storage, installer_upload_id, installer_chunk_count,
        installer_path, installer_filename, installer_size, installer_updated_at,
        created_at, updated_at
      FROM products
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, id ASC
    `);

    const products = productsResult.rows.map(formatPublicProduct);
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

// Tekil ürün detayı (/urunler/:slug)
router.get('/products/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const productRes = await query(
      `
      SELECT
        id, slug, name, tagline, description, features,
        version, category, platform, badge, is_featured,
        has_licensing, sort_order, default_plan,
        installer_storage, installer_upload_id, installer_chunk_count,
        installer_path, installer_filename, installer_size, installer_updated_at,
        created_at, updated_at
      FROM products
      WHERE slug = $1 AND is_active = TRUE
      LIMIT 1
      `,
      [slug]
    );

    if (productRes.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    res.json({ product: formatPublicProduct(productRes.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// Aktif referans web siteleri
router.get('/references', async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT id, name, url, badge, description, highlights, sort_order, created_at
      FROM site_references
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, id ASC
    `);
    res.json({ references: result.rows });
  } catch (err) {
    next(err);
  }
});

// İletişim formu mesaj kaydı
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla mesaj gönderdiniz. Lütfen biraz sonra tekrar deneyin.' },
});

router.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const fullName = String(req.body?.full_name || '').trim().slice(0, 100);
    const email = normalizeEmail(req.body?.email);
    const topic = String(req.body?.topic || 'Genel').trim().slice(0, 60);
    const message = String(req.body?.message || '').trim().slice(0, 2000);

    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Lütfen adınızı ve soyadınızı girin.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi girin.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ error: 'Mesajınız en az 10 karakter olmalıdır.' });
    }

    await query(
      `INSERT INTO contact_messages (full_name, email, topic, message) VALUES ($1, $2, $3, $4)`,
      [fullName, email, topic, message]
    );

    res.status(201).json({
      ok: true,
      message: 'Mesajınız başarıyla alındı! En kısa sürede size dönüş yapacağız.',
    });
  } catch (err) {
    next(err);
  }
});

// Sadece giriş yapmış üyeler indirebilir:
// Kullanıcı masaüstü uygulama aktivasyon e-posta ve şifresini girer,
// adminin seçtiği aktif plana göre lisans üretilir ve .exe sonuna 512 byte gömülüp indirilir.
router.post('/products/:slug/download', requireUser, downloadLimiter, async (req, res, next) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || '');

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Lütfen geçerli bir aktivasyon e-posta adresi girin.' });
  }

  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: 'Uygulama şifresi en az 6, en fazla 128 karakter olmalıdır.' });
  }

  let client;
  try {
    const pool = getPool();
    client = await pool.connect();
    await client.query('BEGIN');

    const prodQuery = await client.query(
      `
      SELECT
        id, name, slug, default_plan,
        installer_storage, installer_upload_id, installer_chunk_count,
        installer_path, installer_filename, installer_size
      FROM products
      WHERE slug = $1 AND is_active = TRUE
      LIMIT 1
      `,
      [slug]
    );

    if (prodQuery.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    const product = prodQuery.rows[0];
    if (!hasProductInstaller(product)) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        error: 'Bu ürün için kurulum dosyası henüz yüklenmemiş. Lütfen daha sonra tekrar deneyin.',
      });
    }

    const planConfig = PLAN_CONFIG[product.default_plan] || PLAN_CONFIG.trial30;
    const plan = planConfig.plan;

    // 1 E-posta = 1 Deneme Kuralı (ürün bazlı, plan trial30 veya trial60 ise)
    if (planConfig.isTrial) {
      await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [
        `trial:${product.id}:${email}`,
      ]);

      const existingTrial = await client.query(
        `
        SELECT id, plan, created_at
        FROM licenses
        WHERE LOWER(email) = $1
          AND plan IN ('trial30', 'trial60')
          AND (product_id = $2 OR product_id IS NULL)
        LIMIT 1
        `,
        [email, product.id]
      );

      if (existingTrial.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          error:
            'Bu e-posta adresi ile daha önce bir deneme lisansı alınmış. Her e-posta adresi yalnızca 1 kez deneme sürümü indirebilir.',
        });
      }
    }

    const passwordHash = hashPassword(password);
    const durationDays = planConfig.durationDays;

    // Benzersiz lisans anahtarı oluştur
    let licenseKey = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateLicenseKey(plan);
      const exists = await client.query(
        `SELECT 1 FROM licenses WHERE license_key = $1 LIMIT 1`,
        [candidate]
      );
      if (exists.rows.length === 0) {
        licenseKey = candidate;
        break;
      }
    }

    if (!licenseKey) {
      await client.query('ROLLBACK');
      return res.status(500).json({ error: 'Benzersiz lisans anahtarı üretilemedi.' });
    }

    // 512 byte lisans bloğunu DB commit öncesi üret ve doğrula
    const licenseBlock = buildLicenseBlock({
      licenseKey,
      email,
      plan,
      durationDays,
    });

    await client.query(
      `
      INSERT INTO licenses (license_key, email, password_hash, plan, duration_days, is_active, product_id)
      VALUES ($1, $2, $3, $4, $5, TRUE, $6)
      `,
      [licenseKey, email, passwordHash, plan, durationDays, product.id]
    );

    await client.query('COMMIT');
    client.release();
    client = null;

    const downloadFilename = product.installer_filename || `${product.slug}-setup.exe`;

    if (product.installer_storage === 'db') {
      return res.json({
        mode: 'db_chunks',
        slug: product.slug,
        upload_id: product.installer_upload_id,
        chunk_count: Number(product.installer_chunk_count),
        total_size: Number(product.installer_size || 0),
        filename: downloadFilename,
        license_key: licenseKey,
        license_block_base64: licenseBlock.toString('base64'),
      });
    }

    await streamExeWithLicense({
      res,
      filePath: product.installer_path,
      downloadFilename,
      licenseBlock,
      licenseKey,
    });
  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      client.release();
    }
    next(err);
  }
});

// Neon DB'de parçalı saklanan kurulum (.exe) dosyasının tek bir parçasını indir
router.get('/products/:slug/installer-chunk/:index', requireUser, async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const chunkIndex = Number(req.params.index);
    const requestedUploadId = String(req.query?.uploadId || '').trim();

    if (!Number.isInteger(chunkIndex) || chunkIndex < 0) {
      return res.status(400).json({ error: 'Geçersiz parça indeksi.' });
    }

    const prodRes = await query(
      `
      SELECT id, installer_storage, installer_upload_id
      FROM products
      WHERE slug = $1 AND is_active = TRUE
      LIMIT 1
      `,
      [slug]
    );

    if (prodRes.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    const product = prodRes.rows[0];
    const uploadId = requestedUploadId || product.installer_upload_id;
    if (product.installer_storage !== 'db' || !uploadId) {
      return res.status(404).json({ error: 'Kurulum dosyası bulunamadı.' });
    }

    const chunkRes = await query(
      `
      SELECT data
      FROM product_installer_chunks
      WHERE product_id = $1 AND upload_id = $2 AND chunk_index = $3
      LIMIT 1
      `,
      [product.id, uploadId, chunkIndex]
    );

    if (chunkRes.rows.length === 0) {
      return res.status(404).json({ error: 'Kurulum dosyası parçası bulunamadı.' });
    }

    const buf = chunkRes.rows[0].data;
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buf);
  } catch (err) {
    next(err);
  }
});

export default router;
