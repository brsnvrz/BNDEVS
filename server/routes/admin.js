import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../config/db.js';
import {
  clearAdminCookie,
  requireAdmin,
  setAdminCookie,
  signAdminToken,
  verifyAdminPassword,
} from '../middleware/adminAuth.js';
import { installerUpload } from '../middleware/upload.js';
import {
  PLAN_CONFIG,
  generateLicenseKey,
  hashPassword,
  isValidEmail,
  normalizeEmail,
} from '../utils/license.js';
import {
  isSmtpConfigured,
  sendPasswordViewCodeEmail,
  sendSupportAccessCodeEmail,
} from '../utils/mailer.js';
import {
  decryptUserPassword,
  getOptionalUser,
  setUserCookie,
  signUserToken,
} from '../middleware/userAuth.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla başarısız giriş denemesi. Lütfen 15 dakika sonra tekrar deneyin.' },
});

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function safeUnlink(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.warn('[UPLOAD] Eski dosya silinemedi:', err.message);
  }
}

function hasProductInstaller(p) {
  if (!p) return false;
  if (p.installer_storage === 'db') {
    return Boolean(p.installer_upload_id && Number(p.installer_chunk_count) > 0);
  }
  return Boolean(p.installer_path && fs.existsSync(p.installer_path));
}

// ---------- AUTH ----------

router.post('/login', loginLimiter, (req, res) => {
  const password = String(req.body?.password || '');
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'Sunucuda ADMIN_PASSWORD tanımlanmamış.' });
  }

  if (!verifyAdminPassword(password)) {
    return res.status(401).json({ error: 'Yönetici şifresi hatalı.' });
  }

  const token = signAdminToken();
  setAdminCookie(res, token);
  res.json({ ok: true });
});

router.post('/logout', (_req, res) => {
  clearAdminCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

// Bundan sonraki tüm admin uçları oturum gerektirir
router.use(requireAdmin);

// ---------- ÜRÜN YÖNETİMİ ----------

router.get('/products', async (_req, res, next) => {
  try {
    const productsRes = await query(`
      SELECT *
      FROM products
      ORDER BY sort_order ASC, id ASC
    `);

    const packagesRes = await query(`
      SELECT *
      FROM product_packages
      ORDER BY
        CASE plan
          WHEN 'trial30' THEN 1
          WHEN 'trial60' THEN 2
          WHEN 'unlimited' THEN 3
          ELSE 4
        END
    `);

    const byProduct = new Map();
    for (const pkg of packagesRes.rows) {
      const enriched = {
        ...pkg,
        file_size: pkg.file_size ? Number(pkg.file_size) : null,
        file_exists: Boolean(pkg.file_path && fs.existsSync(pkg.file_path)),
      };
      if (!byProduct.has(pkg.product_id)) {
        byProduct.set(pkg.product_id, []);
      }
      byProduct.get(pkg.product_id).push(enriched);
    }

    const products = productsRes.rows.map((p) => ({
      ...p,
      installer_size: p.installer_size ? Number(p.installer_size) : null,
      installer_exists: hasProductInstaller(p),
      packages: byProduct.get(p.id) || [],
    }));

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Ürün adı zorunludur.' });
    }

    const slug = slugify(req.body?.slug || name);
    if (!slug) {
      return res.status(400).json({ error: 'Geçerli bir URL kısa adı (slug) girin.' });
    }

    const tagline = String(req.body?.tagline || '').trim();
    const description = String(req.body?.description || '').trim();
    const features = Array.isArray(req.body?.features)
      ? req.body.features.map((f) => String(f).trim()).filter(Boolean)
      : [];
    const version = String(req.body?.version || '1.0.0').trim();
    const category = String(req.body?.category || 'Masaüstü Yazılım').trim();
    const platform = String(req.body?.platform || 'Windows 10 / 11 (64-bit)').trim();
    const badge = String(req.body?.badge || '').trim();
    const is_featured = Boolean(req.body?.is_featured);
    const is_active = req.body?.is_active !== false;
    const has_licensing = req.body?.has_licensing !== false;
    const sort_order = Number.isFinite(Number(req.body?.sort_order))
      ? Number(req.body.sort_order)
      : 10;

    const inserted = await query(
      `
      INSERT INTO products (
        slug, name, tagline, description, features, version,
        category, platform, badge, is_featured, is_active, has_licensing, sort_order
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
      `,
      [
        slug,
        name,
        tagline,
        description,
        JSON.stringify(features),
        version,
        category,
        platform,
        badge,
        is_featured,
        is_active,
        has_licensing,
        sort_order,
      ]
    );

    const product = inserted.rows[0];

    // Lisanslı ürünlerde 3 paket slotunu otomatik oluştur
    if (has_licensing) {
      const defaults = [
        ['trial30', '30 Gün Deneme', 30, '30 günlük tam özellikli deneme sürümü.'],
        ['trial60', '60 Gün Deneme', 60, '60 günlük genişletilmiş deneme sürümü.'],
        ['unlimited', 'Sınırsız Lisans', 0, 'Süre sınırı olmayan tam lisans paketi.'],
      ];
      for (const [plan, label, days, desc] of defaults) {
        await query(
          `
          INSERT INTO product_packages (product_id, plan, label, duration_days, description, version, is_active)
          VALUES ($1, $2, $3, $4, $5, $6, TRUE)
          ON CONFLICT (product_id, plan) DO NOTHING
          `,
          [product.id, plan, label, days, desc, version]
        );
      }
    }

    res.status(201).json({ product });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Bu slug ile kayıtlı başka bir ürün zaten var.' });
    }
    next(err);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz ürün ID.' });
    }

    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Ürün adı zorunludur.' });
    }

    const slug = slugify(req.body?.slug || name);
    const tagline = String(req.body?.tagline || '').trim();
    const description = String(req.body?.description || '').trim();
    const features = Array.isArray(req.body?.features)
      ? req.body.features.map((f) => String(f).trim()).filter(Boolean)
      : [];
    const version = String(req.body?.version || '1.0.0').trim();
    const category = String(req.body?.category || 'Masaüstü Yazılım').trim();
    const platform = String(req.body?.platform || 'Windows 10 / 11 (64-bit)').trim();
    const badge = String(req.body?.badge || '').trim();
    const is_featured = Boolean(req.body?.is_featured);
    const is_active = Boolean(req.body?.is_active);
    const has_licensing = req.body?.has_licensing !== false;
    const sort_order = Number.isFinite(Number(req.body?.sort_order))
      ? Number(req.body.sort_order)
      : 0;

    const updated = await query(
      `
      UPDATE products
      SET
        slug = $1,
        name = $2,
        tagline = $3,
        description = $4,
        features = $5::jsonb,
        version = $6,
        category = $7,
        platform = $8,
        badge = $9,
        is_featured = $10,
        is_active = $11,
        has_licensing = $12,
        sort_order = $13,
        updated_at = NOW()
      WHERE id = $14
      RETURNING *
      `,
      [
        slug,
        name,
        tagline,
        description,
        JSON.stringify(features),
        version,
        category,
        platform,
        badge,
        is_featured,
        is_active,
        has_licensing,
        sort_order,
        id,
      ]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    res.json({ product: updated.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Bu slug başka bir üründe kullanılıyor.' });
    }
    next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz ürün ID.' });
    }

    const pkgs = await query(
      `SELECT file_path FROM product_packages WHERE product_id = $1`,
      [id]
    );

    const deleted = await query(`DELETE FROM products WHERE id = $1 RETURNING id`, [id]);
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    for (const row of pkgs.rows) {
      safeUnlink(row.file_path);
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- NEON DB PARÇALI (.EXE) YÜKLEME (VERCEL 4.5 MB LİMİTİNİ AŞAR) ----------

router.post('/products/:productId/installer/init', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId)) {
      return res.status(400).json({ error: 'Geçersiz ürün ID.' });
    }

    const filename = path.basename(String(req.body?.filename || '').trim());
    const ext = path.extname(filename).toLowerCase();
    if (!filename || ext !== '.exe') {
      return res.status(400).json({ error: 'Yalnızca .exe uzantılı kurulum dosyaları yüklenebilir.' });
    }

    const totalSize = Number(req.body?.total_size);
    const totalChunks = Number(req.body?.total_chunks);
    if (!Number.isFinite(totalSize) || totalSize <= 0) {
      return res.status(400).json({ error: 'Geçersiz dosya boyutu.' });
    }
    if (!Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > 400) {
      return res.status(400).json({ error: 'Geçersiz parça sayısı.' });
    }

    const existing = await query(
      `SELECT id, installer_upload_id FROM products WHERE id = $1 LIMIT 1`,
      [productId]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    // 2 saatten eski yarım kalmış yüklemeleri temizle
    const activeUploadId = existing.rows[0].installer_upload_id || '';
    await query(
      `
      DELETE FROM product_installer_chunks
      WHERE product_id = $1
        AND upload_id <> $2
        AND created_at < NOW() - INTERVAL '2 hours'
      `,
      [productId, activeUploadId]
    );

    const uploadId = `${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    res.json({ upload_id: uploadId });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/products/:productId/installer/chunk',
  express.raw({ type: 'application/octet-stream', limit: '4mb' }),
  async (req, res, next) => {
    try {
      const productId = Number(req.params.productId);
      const uploadId = String(req.query?.uploadId || '').trim();
      const chunkIndex = Number(req.query?.index);

      if (!Number.isInteger(productId)) {
        return res.status(400).json({ error: 'Geçersiz ürün ID.' });
      }
      if (!uploadId || uploadId.length > 80) {
        return res.status(400).json({ error: 'Geçersiz yükleme oturumu (uploadId).' });
      }
      if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex > 400) {
        return res.status(400).json({ error: 'Geçersiz parça indeksi.' });
      }
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).json({ error: 'Boş dosya parçası alındı.' });
      }

      await query(
        `
        INSERT INTO product_installer_chunks (product_id, upload_id, chunk_index, data)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (product_id, upload_id, chunk_index)
        DO UPDATE SET data = EXCLUDED.data, created_at = NOW()
        `,
        [productId, uploadId, chunkIndex, req.body]
      );

      res.json({ ok: true, index: chunkIndex, size: req.body.length });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/products/:productId/installer/complete', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const uploadId = String(req.body?.upload_id || '').trim();
    const filename = path.basename(String(req.body?.filename || '').trim());
    const totalChunks = Number(req.body?.total_chunks);

    if (!Number.isInteger(productId) || !uploadId || !filename) {
      return res.status(400).json({ error: 'Eksik yükleme tamamlama bilgisi.' });
    }
    if (path.extname(filename).toLowerCase() !== '.exe') {
      return res.status(400).json({ error: 'Yalnızca .exe uzantılı kurulum dosyaları yüklenebilir.' });
    }

    const existing = await query(
      `SELECT id, installer_path, default_plan, version FROM products WHERE id = $1 LIMIT 1`,
      [productId]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    const statsRes = await query(
      `
      SELECT
        COUNT(*)::int AS cnt,
        COALESCE(SUM(octet_length(data)), 0)::bigint AS total_bytes
      FROM product_installer_chunks
      WHERE product_id = $1 AND upload_id = $2
      `,
      [productId, uploadId]
    );

    const chunkCount = Number(statsRes.rows[0]?.cnt || 0);
    const totalBytes = Number(statsRes.rows[0]?.total_bytes || 0);

    if (chunkCount !== totalChunks || totalBytes <= 0) {
      return res.status(400).json({
        error: `Yükleme eksik kaldı (${chunkCount}/${totalChunks} parça alındı). Lütfen tekrar deneyin.`,
      });
    }

    const oldPath = existing.rows[0].installer_path;
    const version = String(req.body?.version || '').trim() || existing.rows[0].version;
    const requestedPlan = String(req.body?.default_plan || '').trim();
    const defaultPlan = PLAN_CONFIG[requestedPlan]
      ? requestedPlan
      : existing.rows[0].default_plan || 'trial30';

    const updated = await query(
      `
      UPDATE products
      SET
        installer_storage = 'db',
        installer_upload_id = $1,
        installer_chunk_count = $2,
        installer_path = NULL,
        installer_filename = $3,
        installer_size = $4,
        installer_updated_at = NOW(),
        version = $5,
        default_plan = $6,
        updated_at = NOW()
      WHERE id = $7
      RETURNING *
      `,
      [uploadId, chunkCount, filename, totalBytes, version, defaultPlan, productId]
    );

    // Eski parça kayıtlarını ve varsa yerel dosyayı temizle
    await query(
      `DELETE FROM product_installer_chunks WHERE product_id = $1 AND upload_id <> $2`,
      [productId, uploadId]
    );
    if (oldPath) {
      safeUnlink(oldPath);
    }

    const p = updated.rows[0];
    res.json({
      product: {
        ...p,
        installer_size: p.installer_size ? Number(p.installer_size) : null,
        installer_exists: true,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/products/:productId/installer/abort', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const uploadId = String(req.body?.upload_id || '').trim();
    if (!Number.isInteger(productId) || !uploadId) {
      return res.json({ ok: true });
    }

    await query(
      `
      DELETE FROM product_installer_chunks
      WHERE product_id = $1
        AND upload_id = $2
        AND upload_id <> COALESCE((SELECT installer_upload_id FROM products WHERE id = $1), '')
      `,
      [productId, uploadId]
    );

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- TEKİL SETUP (.EXE) YÜKLEME & ÜRÜN PLANI ----------

router.post(
  '/products/:productId/installer',
  (req, res, next) => {
    installerUpload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Dosya yükleme hatası.' });
      }
      next();
    });
  },
  async (req, res, next) => {
    try {
      const productId = Number(req.params.productId);
      if (!Number.isInteger(productId)) {
        if (req.file) safeUnlink(req.file.path);
        return res.status(400).json({ error: 'Geçersiz ürün ID.' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'Lütfen bir .exe kurulum dosyası seçin.' });
      }

      const existing = await query(
        `SELECT id, installer_path, default_plan, version FROM products WHERE id = $1 LIMIT 1`,
        [productId]
      );
      if (existing.rows.length === 0) {
        safeUnlink(req.file.path);
        return res.status(404).json({ error: 'Ürün bulunamadı.' });
      }

      const oldPath = existing.rows[0].installer_path;
      const version = String(req.body?.version || '').trim() || existing.rows[0].version;
      const requestedPlan = String(req.body?.default_plan || '').trim();
      const defaultPlan = PLAN_CONFIG[requestedPlan]
        ? requestedPlan
        : existing.rows[0].default_plan || 'trial30';

      const updated = await query(
        `
        UPDATE products
        SET
          installer_path = $1,
          installer_filename = $2,
          installer_size = $3,
          installer_updated_at = NOW(),
          version = $4,
          default_plan = $5,
          updated_at = NOW()
        WHERE id = $6
        RETURNING *
        `,
        [
          req.file.path,
          req.file.originalname,
          req.file.size,
          version,
          defaultPlan,
          productId,
        ]
      );

      if (oldPath && oldPath !== req.file.path) {
        safeUnlink(oldPath);
      }

      const p = updated.rows[0];
      res.json({
        product: {
          ...p,
          installer_size: p.installer_size ? Number(p.installer_size) : null,
          installer_exists: true,
        },
      });
    } catch (err) {
      if (req.file) safeUnlink(req.file.path);
      next(err);
    }
  }
);

router.patch('/products/:productId/plan', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const plan = String(req.body?.default_plan || '').trim();

    if (!Number.isInteger(productId) || !PLAN_CONFIG[plan]) {
      return res.status(400).json({
        error: 'Geçersiz ürün veya plan. (trial30, trial60 veya unlimited)',
      });
    }

    const updated = await query(
      `
      UPDATE products
      SET default_plan = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
      `,
      [plan, productId]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    const p = updated.rows[0];
    res.json({
      product: {
        ...p,
        installer_size: p.installer_size ? Number(p.installer_size) : null,
        installer_exists: hasProductInstaller(p),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:productId/installer', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId)) {
      return res.status(400).json({ error: 'Geçersiz ürün ID.' });
    }

    const existing = await query(
      `SELECT installer_path FROM products WHERE id = $1 LIMIT 1`,
      [productId]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Ürün bulunamadı.' });
    }

    safeUnlink(existing.rows[0].installer_path);
    await query(`DELETE FROM product_installer_chunks WHERE product_id = $1`, [productId]);

    const updated = await query(
      `
      UPDATE products
      SET
        installer_storage = 'local',
        installer_upload_id = NULL,
        installer_chunk_count = 0,
        installer_path = NULL,
        installer_filename = NULL,
        installer_size = NULL,
        installer_updated_at = NULL,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [productId]
    );

    res.json({
      product: {
        ...updated.rows[0],
        installer_exists: false,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ---------- SETUP .EXE YÜKLEME & PAKET YÖNETİMİ ----------

router.post(
  '/products/:productId/packages/:plan/upload',
  (req, res, next) => {
    const plan = String(req.params.plan || '');
    if (!PLAN_CONFIG[plan]) {
      return res.status(400).json({ error: 'Geçersiz plan. (trial30, trial60 veya unlimited)' });
    }
    installerUpload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Dosya yükleme hatası.' });
      }
      next();
    });
  },
  async (req, res, next) => {
    try {
      const productId = Number(req.params.productId);
      const plan = String(req.params.plan);
      const planCfg = PLAN_CONFIG[plan];

      if (!Number.isInteger(productId)) {
        if (req.file) safeUnlink(req.file.path);
        return res.status(400).json({ error: 'Geçersiz ürün ID.' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'Lütfen bir .exe kurulum dosyası seçin.' });
      }

      const existing = await query(
        `SELECT id, file_path FROM product_packages WHERE product_id = $1 AND plan = $2 LIMIT 1`,
        [productId, plan]
      );

      const version = String(req.body?.version || '1.0.0').trim();
      const label = String(req.body?.label || planCfg.label).trim();
      const description = String(req.body?.description || '').trim();

      let result;
      if (existing.rows.length > 0) {
        const oldPath = existing.rows[0].file_path;
        result = await query(
          `
          UPDATE product_packages
          SET
            file_path = $1,
            original_filename = $2,
            file_size = $3,
            version = COALESCE(NULLIF($4, ''), version),
            label = COALESCE(NULLIF($5, ''), label),
            description = CASE WHEN $6 <> '' THEN $6 ELSE description END,
            is_active = TRUE,
            updated_at = NOW()
          WHERE product_id = $7 AND plan = $8
          RETURNING *
          `,
          [
            req.file.path,
            req.file.originalname,
            req.file.size,
            version,
            label,
            description,
            productId,
            plan,
          ]
        );
        if (oldPath && oldPath !== req.file.path) {
          safeUnlink(oldPath);
        }
      } else {
        result = await query(
          `
          INSERT INTO product_packages (
            product_id, plan, label, duration_days, description,
            file_path, original_filename, file_size, version, is_active
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
          RETURNING *
          `,
          [
            productId,
            plan,
            label,
            planCfg.durationDays,
            description,
            req.file.path,
            req.file.originalname,
            req.file.size,
            version,
          ]
        );
      }

      const pkg = result.rows[0];
      res.json({
        package: {
          ...pkg,
          file_size: pkg.file_size ? Number(pkg.file_size) : null,
          file_exists: true,
        },
      });
    } catch (err) {
      if (req.file) safeUnlink(req.file.path);
      next(err);
    }
  }
);

router.patch('/products/:productId/packages/:plan', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const plan = String(req.params.plan || '');
    if (!Number.isInteger(productId) || !PLAN_CONFIG[plan]) {
      return res.status(400).json({ error: 'Geçersiz ürün veya paket.' });
    }

    const is_active =
      typeof req.body?.is_active === 'boolean' ? req.body.is_active : undefined;
    const label = typeof req.body?.label === 'string' ? req.body.label.trim() : undefined;
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : undefined;
    const version =
      typeof req.body?.version === 'string' ? req.body.version.trim() : undefined;

    const updated = await query(
      `
      UPDATE product_packages
      SET
        is_active = COALESCE($1, is_active),
        label = COALESCE(NULLIF($2, ''), label),
        description = COALESCE($3, description),
        version = COALESCE(NULLIF($4, ''), version),
        updated_at = NOW()
      WHERE product_id = $5 AND plan = $6
      RETURNING *
      `,
      [is_active, label, description, version, productId, plan]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Paket bulunamadı.' });
    }

    const pkg = updated.rows[0];
    res.json({
      package: {
        ...pkg,
        file_size: pkg.file_size ? Number(pkg.file_size) : null,
        file_exists: Boolean(pkg.file_path && fs.existsSync(pkg.file_path)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:productId/packages/:plan/file', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const plan = String(req.params.plan || '');
    if (!Number.isInteger(productId) || !PLAN_CONFIG[plan]) {
      return res.status(400).json({ error: 'Geçersiz ürün veya paket.' });
    }

    const existing = await query(
      `SELECT file_path FROM product_packages WHERE product_id = $1 AND plan = $2 LIMIT 1`,
      [productId, plan]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Paket bulunamadı.' });
    }

    safeUnlink(existing.rows[0].file_path);

    const updated = await query(
      `
      UPDATE product_packages
      SET file_path = NULL, original_filename = NULL, file_size = NULL, updated_at = NOW()
      WHERE product_id = $1 AND plan = $2
      RETURNING *
      `,
      [productId, plan]
    );

    res.json({ package: { ...updated.rows[0], file_exists: false } });
  } catch (err) {
    next(err);
  }
});

// ---------- LİSANS YÖNETİMİ & KILL SWITCH ----------

router.get('/licenses', async (req, res, next) => {
  try {
    const search = String(req.query?.search || '').trim();
    const plan = String(req.query?.plan || '').trim();
    const status = String(req.query?.status || '').trim();
    const rawProductId = String(req.query?.product_id || '').trim();

    let productFilterMode = 'all'; // 'all' | 'id' | 'unassigned'
    let productFilterId = null;
    if (rawProductId === 'unassigned') {
      productFilterMode = 'unassigned';
    } else if (rawProductId && /^\d+$/.test(rawProductId)) {
      productFilterMode = 'id';
      productFilterId = Number(rawProductId);
    }

    const statsConditions = [];
    const statsParams = [];
    if (productFilterMode === 'id') {
      statsParams.push(productFilterId);
      statsConditions.push(`product_id = $${statsParams.length}`);
    } else if (productFilterMode === 'unassigned') {
      statsConditions.push(`product_id IS NULL`);
    }
    const statsWhere = statsConditions.length > 0 ? `WHERE ${statsConditions.join(' AND ')}` : '';

    const [statsRes, productsRes, totalAllRes] = await Promise.all([
      query(
        `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (
            WHERE is_active = TRUE AND (expires_at IS NULL OR expires_at > NOW())
          )::int AS active,
          COUNT(*) FILTER (WHERE is_active = FALSE)::int AS revoked,
          COUNT(*) FILTER (
            WHERE is_active = TRUE AND expires_at IS NOT NULL AND expires_at <= NOW()
          )::int AS expired
        FROM licenses
        ${statsWhere}
        `,
        statsParams
      ),
      query(`
        SELECT
          p.id,
          p.name,
          p.slug,
          COUNT(l.id)::int AS license_count
        FROM products p
        LEFT JOIN licenses l ON l.product_id = p.id
        GROUP BY p.id
        ORDER BY p.sort_order ASC, p.id ASC
      `),
      query(`
        SELECT
          COUNT(*)::int AS total_all,
          COUNT(*) FILTER (WHERE product_id IS NULL)::int AS unassigned_count
        FROM licenses
      `),
    ]);

    const conditions = [];
    const params = [];

    if (productFilterMode === 'id') {
      params.push(productFilterId);
      conditions.push(`l.product_id = $${params.length}`);
    } else if (productFilterMode === 'unassigned') {
      conditions.push(`l.product_id IS NULL`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(l.email ILIKE $${idx} OR l.license_key ILIKE $${idx} OR COALESCE(l.machine_id, '') ILIKE $${idx} OR COALESCE(l.revoked_reason, '') ILIKE $${idx} OR COALESCE(p.name, '') ILIKE $${idx})`
      );
    }

    if (plan && PLAN_CONFIG[plan]) {
      params.push(plan);
      conditions.push(`l.plan = $${params.length}`);
    }

    if (status === 'active') {
      conditions.push(`l.is_active = TRUE AND (l.expires_at IS NULL OR l.expires_at > NOW())`);
    } else if (status === 'revoked') {
      conditions.push(`l.is_active = FALSE`);
    } else if (status === 'expired') {
      conditions.push(`l.is_active = TRUE AND l.expires_at IS NOT NULL AND l.expires_at <= NOW()`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const listRes = await query(
      `
      SELECT
        l.id, l.license_key, l.email, l.plan, l.duration_days, l.is_active,
        l.created_at, l.activated_at, l.expires_at, l.last_check_at, l.machine_id, l.revoked_reason,
        l.product_id,
        p.name AS product_name,
        p.slug AS product_slug
      FROM licenses l
      LEFT JOIN products p ON p.id = l.product_id
      ${whereClause}
      ORDER BY l.created_at DESC, l.id DESC
      LIMIT 500
      `,
      params
    );

    res.json({
      stats: statsRes.rows[0],
      licenses: listRes.rows,
      products: productsRes.rows,
      total_all: totalAllRes.rows[0]?.total_all || 0,
      unassigned_count: totalAllRes.rows[0]?.unassigned_count || 0,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/licenses', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    const plan = String(req.body?.plan || 'trial30').trim();
    const planCfg = PLAN_CONFIG[plan];

    if (!planCfg) {
      return res.status(400).json({ error: 'Geçersiz plan seçimi.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Geçerli bir e-posta adresi girin.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Şifre en az 6 karakter olmalıdır.' });
    }

    let productId = null;
    if (req.body?.product_id !== undefined && req.body?.product_id !== null && req.body?.product_id !== '') {
      const parsedId = Number(req.body.product_id);
      if (!Number.isInteger(parsedId)) {
        return res.status(400).json({ error: 'Geçersiz uygulama seçimi.' });
      }
      const prodCheck = await query(`SELECT id FROM products WHERE id = $1 LIMIT 1`, [parsedId]);
      if (prodCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Seçilen uygulama bulunamadı.' });
      }
      productId = parsedId;
    }

    const durationDays =
      req.body?.duration_days !== undefined && req.body?.duration_days !== ''
        ? Math.max(0, Number(req.body.duration_days))
        : planCfg.durationDays;

    const licenseKey = generateLicenseKey(plan);
    const passwordHash = hashPassword(password);

    const inserted = await query(
      `
      INSERT INTO licenses (license_key, email, password_hash, plan, duration_days, is_active, product_id)
      VALUES ($1, $2, $3, $4, $5, TRUE, $6)
      RETURNING
        id, license_key, email, plan, duration_days, is_active,
        created_at, activated_at, expires_at, last_check_at, machine_id, revoked_reason, product_id
      `,
      [licenseKey, email, passwordHash, plan, durationDays, productId]
    );

    res.status(201).json({ license: inserted.rows[0] });
  } catch (err) {
    next(err);
  }
});

// Lisansın ait olduğu uygulamayı değiştir
router.patch('/licenses/:id/product', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz lisans ID.' });
    }

    let productId = null;
    if (req.body?.product_id !== undefined && req.body?.product_id !== null && req.body?.product_id !== '') {
      const parsedId = Number(req.body.product_id);
      if (!Number.isInteger(parsedId)) {
        return res.status(400).json({ error: 'Geçersiz uygulama seçimi.' });
      }
      const prodCheck = await query(`SELECT id FROM products WHERE id = $1 LIMIT 1`, [parsedId]);
      if (prodCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Seçilen uygulama bulunamadı.' });
      }
      productId = parsedId;
    }

    const updated = await query(
      `
      UPDATE licenses
      SET product_id = $1
      WHERE id = $2
      RETURNING
        id, license_key, email, plan, duration_days, is_active,
        created_at, activated_at, expires_at, last_check_at, machine_id, revoked_reason, product_id
      `,
      [productId, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Lisans bulunamadı.' });
    }

    res.json({ license: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

// Lisans Planını Değiştir (plan değişince key prefixi, duration_days ve expires_at da otomatik güncellenir)
router.patch('/licenses/:id/plan', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const newPlan = String(req.body?.plan || '').trim();
    const planCfg = PLAN_CONFIG[newPlan];

    if (!Number.isInteger(id) || !planCfg) {
      return res.status(400).json({ error: 'Geçersiz lisans ID veya plan.' });
    }

    const existingRes = await query(
      `SELECT id, license_key, plan, activated_at FROM licenses WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: 'Lisans bulunamadı.' });
    }

    const current = existingRes.rows[0];
    let newKey = current.license_key;

    if (current.plan !== newPlan) {
      const replaced = current.license_key.replace(/^BN-(30D|60D|UNL)-/, `${planCfg.prefix}-`);
      if (replaced !== current.license_key) {
        const collision = await query(
          `SELECT 1 FROM licenses WHERE license_key = $1 AND id <> $2 LIMIT 1`,
          [replaced, id]
        );
        newKey = collision.rows.length === 0 ? replaced : generateLicenseKey(newPlan);
      } else {
        newKey = generateLicenseKey(newPlan);
      }
    }

    const durationDays = planCfg.durationDays;
    let newExpiresAt = null;
    if (durationDays > 0 && current.activated_at) {
      newExpiresAt = new Date(
        new Date(current.activated_at).getTime() + durationDays * 24 * 60 * 60 * 1000
      );
    }

    const updated = await query(
      `
      UPDATE licenses
      SET
        license_key = $1,
        plan = $2,
        duration_days = $3,
        expires_at = $4
      WHERE id = $5
      RETURNING
        id, license_key, email, plan, duration_days, is_active,
        created_at, activated_at, expires_at, last_check_at, machine_id, revoked_reason
      `,
      [newKey, newPlan, durationDays, newExpiresAt, id]
    );

    res.json({ license: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

// Tek Tıkla Kill Switch (Kapat / Aç)
router.patch('/licenses/:id/toggle', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz lisans ID.' });
    }

    const isActive = Boolean(req.body?.is_active);
    const reason = isActive
      ? null
      : String(req.body?.revoked_reason || '').trim() || 'Yönetici tarafından kapatıldı';

    const updated = await query(
      `
      UPDATE licenses
      SET is_active = $1, revoked_reason = $2
      WHERE id = $3
      RETURNING
        id, license_key, email, plan, duration_days, is_active,
        created_at, activated_at, expires_at, last_check_at, machine_id, revoked_reason
      `,
      [isActive, reason, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Lisans bulunamadı.' });
    }

    res.json({ license: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/licenses/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz lisans ID.' });
    }

    const deleted = await query(`DELETE FROM licenses WHERE id = $1 RETURNING id`, [id]);
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Lisans bulunamadı.' });
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- REFERANS WEB SİTELERİ YÖNETİMİ ----------

function normalizeReferenceUrl(raw) {
  let u = String(raw || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) {
    u = `https://${u}`;
  }
  const parsed = new URL(u);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Geçerli bir http veya https adresi girin.');
  }
  return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, ''));
}

function deriveNameFromUrl(urlStr) {
  try {
    const host = new URL(urlStr).hostname.replace(/^www\./i, '');
    const base = host.split('.')[0];
    return base
      .split(/[-_]+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  } catch {
    return 'Referans Site';
  }
}

router.get('/references', async (_req, res, next) => {
  try {
    const result = await query(`
      SELECT *
      FROM site_references
      ORDER BY sort_order ASC, id ASC
    `);
    res.json({ references: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/references', async (req, res, next) => {
  try {
    let url;
    try {
      url = normalizeReferenceUrl(req.body?.url);
    } catch {
      return res.status(400).json({ error: 'Lütfen geçerli bir web sitesi linki girin.' });
    }
    if (!url) {
      return res.status(400).json({ error: 'Site linki zorunludur.' });
    }

    const name = String(req.body?.name || '').trim() || deriveNameFromUrl(url);
    const badge = String(req.body?.badge || '').trim() || 'Web Referansı';
    const description =
      String(req.body?.description || '').trim() ||
      `${name} için BNDEVS tarafından geliştirilen modern, mobil uyumlu dijital vitrin ve katalog platformu.`;
    const rawHighlights = Array.isArray(req.body?.highlights)
      ? req.body.highlights.map((x) => String(x).trim()).filter(Boolean)
      : [];
    const highlights =
      rawHighlights.length > 0
        ? rawHighlights
        : [
            'Mobil ve masaüstü cihazlara tam uyumlu modern vitrin arayüzü',
            'Hızlı kategori ve ürün katalog görünümü',
            'Yüksek performanslı modern bulut dağıtımı',
            'Marka kimliğine özel sade, premium tasarım dili',
          ];
    const isActive = req.body?.is_active !== false;
    const sortOrder = Number.isFinite(Number(req.body?.sort_order))
      ? Number(req.body.sort_order)
      : 10;

    const inserted = await query(
      `
      INSERT INTO site_references (name, url, badge, description, highlights, is_active, sort_order)
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
      RETURNING *
      `,
      [name, url, badge, description, JSON.stringify(highlights), isActive, sortOrder]
    );

    res.status(201).json({ reference: inserted.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Bu site linki zaten referanslarda kayıtlı.' });
    }
    next(err);
  }
});

router.put('/references/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz referans ID.' });
    }

    let url;
    try {
      url = normalizeReferenceUrl(req.body?.url);
    } catch {
      return res.status(400).json({ error: 'Lütfen geçerli bir web sitesi linki girin.' });
    }
    if (!url) {
      return res.status(400).json({ error: 'Site linki zorunludur.' });
    }

    const name = String(req.body?.name || '').trim() || deriveNameFromUrl(url);
    const badge = String(req.body?.badge || '').trim() || 'Web Referansı';
    const description = String(req.body?.description || '').trim();
    const highlights = Array.isArray(req.body?.highlights)
      ? req.body.highlights.map((x) => String(x).trim()).filter(Boolean)
      : [];
    const isActive = Boolean(req.body?.is_active);
    const sortOrder = Number.isFinite(Number(req.body?.sort_order))
      ? Number(req.body.sort_order)
      : 0;

    const updated = await query(
      `
      UPDATE site_references
      SET name = $1, url = $2, badge = $3, description = $4, highlights = $5::jsonb, is_active = $6, sort_order = $7
      WHERE id = $8
      RETURNING *
      `,
      [name, url, badge, description, JSON.stringify(highlights), isActive, sortOrder, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Referans bulunamadı.' });
    }

    res.json({ reference: updated.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Bu site linki başka bir referansta kullanılıyor.' });
    }
    next(err);
  }
});

router.delete('/references/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz referans ID.' });
    }

    const deleted = await query(`DELETE FROM site_references WHERE id = $1 RETURNING id`, [id]);
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Referans bulunamadı.' });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- KAYITLI HESAPLAR & YETKİ YÖNETİMİ ----------

const ALLOWED_USER_ROLES = new Set(['user', 'admin']);

router.get('/users', async (req, res, next) => {
  try {
    const search = String(req.query?.search || '').trim();
    const roleFilter = String(req.query?.role || '').trim();
    const statusFilter = String(req.query?.status || '').trim();

    const statsRes = await query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_suspended = FALSE)::int AS active,
        COUNT(*) FILTER (WHERE is_suspended = TRUE)::int AS suspended,
        COUNT(*) FILTER (WHERE role = 'admin')::int AS admins
      FROM users
    `);

    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(u.email ILIKE $${idx} OR COALESCE(u.full_name, '') ILIKE $${idx} OR COALESCE(u.suspended_reason, '') ILIKE $${idx})`
      );
    }

    if (roleFilter && ALLOWED_USER_ROLES.has(roleFilter)) {
      params.push(roleFilter);
      conditions.push(`u.role = $${params.length}`);
    }

    if (statusFilter === 'active') {
      conditions.push(`u.is_suspended = FALSE`);
    } else if (statusFilter === 'suspended') {
      conditions.push(`u.is_suspended = TRUE`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const listRes = await query(
      `
      SELECT
        u.id,
        u.email,
        u.full_name,
        u.role,
        u.is_verified,
        u.is_suspended,
        u.suspended_reason,
        u.suspended_at,
        u.created_at,
        u.last_login_at,
        (u.password_enc IS NOT NULL) AS has_recoverable_password,
        COUNT(l.id)::int AS license_count
      FROM users u
      LEFT JOIN licenses l ON LOWER(l.email) = LOWER(u.email)
      ${whereClause}
      GROUP BY u.id
      ORDER BY u.created_at DESC, u.id DESC
      LIMIT 500
      `,
      params
    );

    const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || '');
    const rootAdmin = adminEmail
      ? { email: adminEmail, full_name: 'BNDEVS Ana Yönetici', role: 'super_admin' }
      : null;

    res.json({
      stats: statsRes.rows[0],
      users: listRes.rows,
      root_admin: rootAdmin,
      current_admin_user_id: req.admin?.userId || null,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const role = String(req.body?.role || '').trim();

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (!ALLOWED_USER_ROLES.has(role)) {
      return res.status(400).json({ error: 'Geçersiz yetki seçimi. (user veya admin)' });
    }
    if (req.admin?.userId && req.admin.userId === id && role !== 'admin') {
      return res.status(400).json({ error: 'Kendi yönetici yetkinizi kaldıramazsınız.' });
    }

    const updated = await query(
      `
      UPDATE users
      SET role = $1
      WHERE id = $2
      RETURNING
        id, email, full_name, role, is_verified,
        is_suspended, suspended_reason, suspended_at, created_at, last_login_at
      `,
      [role, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Hesap bulunamadı.' });
    }

    res.json({ user: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/suspend', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (req.admin?.userId && req.admin.userId === id) {
      return res.status(400).json({ error: 'Kendi hesabınızı askıya alamazsınız.' });
    }

    const isSuspended = Boolean(req.body?.is_suspended);
    const reason = isSuspended
      ? String(req.body?.suspended_reason || '').trim().slice(0, 300) ||
        'Yönetici tarafından askıya alındı'
      : null;

    const updated = await query(
      `
      UPDATE users
      SET
        is_suspended = $1,
        suspended_reason = $2,
        suspended_at = CASE WHEN $1 THEN NOW() ELSE NULL END
      WHERE id = $3
      RETURNING
        id, email, full_name, role, is_verified,
        is_suspended, suspended_reason, suspended_at, created_at, last_login_at
      `,
      [isSuspended, reason, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Hesap bulunamadı.' });
    }

    res.json({ user: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (req.admin?.userId && req.admin.userId === id) {
      return res.status(400).json({ error: 'Kendi hesabınızı silemezsiniz.' });
    }

    const deleted = await query(`DELETE FROM users WHERE id = $1 RETURNING id, email`, [id]);
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Hesap bulunamadı.' });
    }

    await query(`DELETE FROM email_verifications WHERE LOWER(email) = LOWER($1)`, [
      deleted.rows[0].email,
    ]);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- KVKK UYUMLU TEK SEFERLİK DESTEK ERİŞİMİ (IMPERSONATION) ----------

const SUPPORT_ACCESS_CODE_TTL_MS = 10 * 60 * 1000; // 10 dakika
const SUPPORT_ACCESS_SESSION_MINUTES = 15; // 15 dakika geçici oturum
const SUPPORT_ACCESS_SESSION_MS = SUPPORT_ACCESS_SESSION_MINUTES * 60 * 1000;
const SUPPORT_ACCESS_MAX_ATTEMPTS = 5;

const supportAccessRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla destek erişimi kodu talep edildi. Lütfen biraz bekleyin.' },
});

const supportAccessVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla kod doğrulama denemesi yapıldı. Lütfen biraz bekleyin.' },
});

function hashSupportCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

function timingSafeHexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

// 1. Adım: Hedef kullanıcının e-postasına tek seferlik 6 haneli onay kodu gönder
router.post('/users/:id/support-access/request', supportAccessRequestLimiter, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (req.admin?.userId && req.admin.userId === id) {
      return res.status(400).json({ error: 'Kendi hesabınız için destek erişimi talep edemezsiniz.' });
    }

    const userRes = await query(
      `SELECT id, email, full_name, role, is_suspended FROM users WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'Hesap bulunamadı.' });
    }

    const targetUser = userRes.rows[0];
    const reason = String(req.body?.reason || '').trim().slice(0, 300);
    const adminEmail = req.admin?.email || normalizeEmail(process.env.ADMIN_EMAIL || '') || 'admin';
    const adminUserId = req.admin?.userId || null;

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashSupportCode(code);
    const expiresAt = new Date(Date.now() + SUPPORT_ACCESS_CODE_TTL_MS);

    // Önceki kullanılmamış destek erişimi kodlarını iptal et
    await query(
      `UPDATE support_access_requests SET used = TRUE WHERE target_user_id = $1 AND purpose = 'impersonate' AND used = FALSE`,
      [targetUser.id]
    );

    const inserted = await query(
      `
      INSERT INTO support_access_requests (
        target_user_id,
        target_email,
        requested_by_admin_id,
        requested_by_admin_email,
        reason,
        purpose,
        code_hash,
        expires_at
      )
      VALUES ($1, $2, $3, $4, $5, 'impersonate', $6, $7)
      RETURNING id, expires_at
      `,
      [targetUser.id, targetUser.email, adminUserId, adminEmail, reason, codeHash, expiresAt]
    );

    const mailResult = await sendSupportAccessCodeEmail(targetUser.email, code, {
      reason,
      adminEmail,
      durationMinutes: SUPPORT_ACCESS_SESSION_MINUTES,
    });

    res.json({
      ok: true,
      request_id: inserted.rows[0].id,
      email: targetUser.email,
      expires_at: inserted.rows[0].expires_at,
      duration_minutes: SUPPORT_ACCESS_SESSION_MINUTES,
      smtpConfigured: isSmtpConfigured(),
      message: mailResult.delivered
        ? `Tek seferlik onay kodu ${targetUser.email} adresine gönderildi. (10 dakika geçerlidir)`
        : 'SMTP ayarlı olmadığı için onay kodu sunucu terminaline yazdırıldı.',
      ...(mailResult.devMode && process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// 2. Adım: Kullanıcının paylaştığı tek seferlik kodu doğrula ve geçici destek oturumu başlat
router.post('/users/:id/support-access/verify', supportAccessVerifyLimiter, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const code = String(req.body?.code || '').trim();

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Lütfen 6 haneli tek seferlik onay kodunu girin.' });
    }

    const reqRes = await query(
      `
      SELECT id, target_user_id, target_email, code_hash, expires_at, attempts
      FROM support_access_requests
      WHERE target_user_id = $1 AND purpose = 'impersonate' AND used = FALSE
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [id]
    );

    if (reqRes.rows.length === 0) {
      return res.status(400).json({
        error: 'Aktif destek erişimi kodu bulunamadı. Lütfen önce kullanıcıya yeni bir onay kodu gönderin.',
      });
    }

    const record = reqRes.rows[0];
    if (new Date(record.expires_at) <= new Date()) {
      await query(`UPDATE support_access_requests SET used = TRUE WHERE id = $1`, [record.id]);
      return res.status(400).json({
        error: 'Onay kodunun süresi dolmuş. Lütfen yeni bir kod gönderin.',
      });
    }

    const incomingHash = hashSupportCode(code);
    if (!timingSafeHexEqual(incomingHash, record.code_hash)) {
      const nextAttempts = Number(record.attempts || 0) + 1;
      const exhausted = nextAttempts >= SUPPORT_ACCESS_MAX_ATTEMPTS;
      await query(
        `UPDATE support_access_requests SET attempts = $1, used = CASE WHEN $2 THEN TRUE ELSE used END WHERE id = $3`,
        [nextAttempts, exhausted, record.id]
      );
      return res.status(400).json({
        error: exhausted
          ? 'Çok fazla hatalı deneme nedeniyle kod iptal edildi. Lütfen yeni bir onay kodu gönderin.'
          : `Onay kodu hatalı. (Kalan deneme: ${SUPPORT_ACCESS_MAX_ATTEMPTS - nextAttempts})`,
      });
    }

    const sessionExpiresAt = new Date(Date.now() + SUPPORT_ACCESS_SESSION_MS);

    // Tek seferlik kullanımı atomik olarak kilitle
    const consumed = await query(
      `
      UPDATE support_access_requests
      SET used = TRUE, used_at = NOW(), session_expires_at = $1
      WHERE id = $2 AND used = FALSE
      RETURNING id
      `,
      [sessionExpiresAt, record.id]
    );
    if (consumed.rows.length === 0) {
      return res.status(400).json({
        error: 'Bu onay kodu zaten kullanılmış. Yeni bir kod talep edin.',
      });
    }

    const userRes = await query(
      `SELECT id, email, full_name, role FROM users WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'Hedef hesap bulunamadı.' });
    }

    const targetUser = userRes.rows[0];
    const adminEmail = req.admin?.email || normalizeEmail(process.env.ADMIN_EMAIL || '') || 'admin';
    const impersonation = {
      requestId: record.id,
      adminUserId: req.admin?.userId || 0,
      adminEmail,
      expiresAt: sessionExpiresAt.toISOString(),
    };

    const impersonatedUser = {
      id: targetUser.id,
      email: targetUser.email,
      full_name: targetUser.full_name || '',
      role: targetUser.role || 'user',
      isAdmin: false,
      impersonation,
    };

    const token = signUserToken(impersonatedUser, {
      expiresIn: `${SUPPORT_ACCESS_SESSION_MINUTES}m`,
      impersonation,
    });
    setUserCookie(res, token, SUPPORT_ACCESS_SESSION_MS);

    res.json({
      ok: true,
      user: impersonatedUser,
      expires_at: sessionExpiresAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// 3. Adım: Destek erişimini sonlandır ve yöneticinin kendi oturumuna geri dön
router.post('/support-access/exit', async (req, res, next) => {
  try {
    const currentUser = getOptionalUser(req);
    if (currentUser?.impersonation?.requestId) {
      await query(
        `UPDATE support_access_requests SET ended_at = NOW() WHERE id = $1 AND ended_at IS NULL`,
        [currentUser.impersonation.requestId]
      );
    }

    let restoredUser;
    if (req.admin?.userId) {
      const adminRes = await query(
        `SELECT id, email, full_name, role FROM users WHERE id = $1 LIMIT 1`,
        [req.admin.userId]
      );
      if (adminRes.rows.length > 0) {
        const row = adminRes.rows[0];
        restoredUser = {
          id: row.id,
          email: row.email,
          full_name: row.full_name || '',
          role: row.role || 'admin',
          isAdmin: row.role === 'admin',
        };
      }
    }

    if (!restoredUser) {
      const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || '');
      restoredUser = {
        id: 0,
        email: adminEmail || 'admin@bndevs.com',
        full_name: 'BNDEVS Yönetici',
        role: 'super_admin',
        isAdmin: true,
      };
    }

    const token = signUserToken(restoredUser);
    setUserCookie(res, token);

    res.json({ ok: true, user: restoredUser });
  } catch (err) {
    next(err);
  }
});

// ---------- E-POSTA KODLU TEK SEFERLİK ŞİFRE GÖRÜNTÜLEME ----------

// 1. Adım: Hedef kullanıcının e-postasına tek seferlik 6 haneli şifre görüntüleme onay kodu gönder
router.post('/users/:id/password-view/request', supportAccessRequestLimiter, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (req.admin?.userId && req.admin.userId === id) {
      return res.status(400).json({ error: 'Kendi şifreniz için bu işlemi kullanamazsınız.' });
    }

    const userRes = await query(
      `SELECT id, email, full_name, password_enc FROM users WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'Hesap bulunamadı.' });
    }

    const targetUser = userRes.rows[0];
    if (!targetUser.password_enc) {
      return res.status(400).json({
        error:
          'Bu hesap önceki sistemle oluşturulduğu için şifreli kopyası bulunmuyor. Kullanıcı hesabına bir kez giriş yaptıktan sonra tek seferlik şifre görüntüleme aktif olacaktır.',
      });
    }

    const reason = String(req.body?.reason || '').trim().slice(0, 300);
    const adminEmail = req.admin?.email || normalizeEmail(process.env.ADMIN_EMAIL || '') || 'admin';
    const adminUserId = req.admin?.userId || null;

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashSupportCode(code);
    const expiresAt = new Date(Date.now() + SUPPORT_ACCESS_CODE_TTL_MS);

    await query(
      `UPDATE support_access_requests SET used = TRUE WHERE target_user_id = $1 AND purpose = 'view_password' AND used = FALSE`,
      [targetUser.id]
    );

    const inserted = await query(
      `
      INSERT INTO support_access_requests (
        target_user_id,
        target_email,
        requested_by_admin_id,
        requested_by_admin_email,
        reason,
        purpose,
        code_hash,
        expires_at
      )
      VALUES ($1, $2, $3, $4, $5, 'view_password', $6, $7)
      RETURNING id, expires_at
      `,
      [targetUser.id, targetUser.email, adminUserId, adminEmail, reason, codeHash, expiresAt]
    );

    const mailResult = await sendPasswordViewCodeEmail(targetUser.email, code, {
      reason,
      adminEmail,
    });

    res.json({
      ok: true,
      request_id: inserted.rows[0].id,
      email: targetUser.email,
      expires_at: inserted.rows[0].expires_at,
      smtpConfigured: isSmtpConfigured(),
      message: mailResult.delivered
        ? `Tek seferlik şifre görüntüleme onay kodu ${targetUser.email} adresine gönderildi. (10 dakika geçerlidir)`
        : 'SMTP ayarlı olmadığı için onay kodu sunucu terminaline yazdırıldı.',
      ...(mailResult.devMode && process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// 2. Adım: Tek seferlik kodu doğrula ve şifreyi yalnızca 1 kez döndür
router.post('/users/:id/password-view/verify', supportAccessVerifyLimiter, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const code = String(req.body?.code || '').trim();

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Geçersiz hesap ID.' });
    }
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Lütfen 6 haneli tek seferlik onay kodunu girin.' });
    }

    const reqRes = await query(
      `
      SELECT id, target_user_id, target_email, code_hash, expires_at, attempts
      FROM support_access_requests
      WHERE target_user_id = $1 AND purpose = 'view_password' AND used = FALSE
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [id]
    );

    if (reqRes.rows.length === 0) {
      return res.status(400).json({
        error: 'Aktif şifre görüntüleme kodu bulunamadı. Lütfen önce kullanıcıya yeni bir onay kodu gönderin.',
      });
    }

    const record = reqRes.rows[0];
    if (new Date(record.expires_at) <= new Date()) {
      await query(`UPDATE support_access_requests SET used = TRUE WHERE id = $1`, [record.id]);
      return res.status(400).json({
        error: 'Onay kodunun süresi dolmuş. Lütfen yeni bir kod gönderin.',
      });
    }

    const incomingHash = hashSupportCode(code);
    if (!timingSafeHexEqual(incomingHash, record.code_hash)) {
      const nextAttempts = Number(record.attempts || 0) + 1;
      const exhausted = nextAttempts >= SUPPORT_ACCESS_MAX_ATTEMPTS;
      await query(
        `UPDATE support_access_requests SET attempts = $1, used = CASE WHEN $2 THEN TRUE ELSE used END WHERE id = $3`,
        [nextAttempts, exhausted, record.id]
      );
      return res.status(400).json({
        error: exhausted
          ? 'Çok fazla hatalı deneme nedeniyle kod iptal edildi. Lütfen yeni bir onay kodu gönderin.'
          : `Onay kodu hatalı. (Kalan deneme: ${SUPPORT_ACCESS_MAX_ATTEMPTS - nextAttempts})`,
      });
    }

    const userRes = await query(
      `SELECT id, email, password_enc FROM users WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'Hedef hesap bulunamadı.' });
    }

    const targetUser = userRes.rows[0];
    const plainPassword = decryptUserPassword(targetUser.password_enc);
    if (!plainPassword) {
      return res.status(400).json({
        error:
          'Bu hesabın şifresi çözülemedi veya henüz şifreli kopyası oluşturulmamış. Kullanıcının tekrar giriş yapması gerekiyor.',
      });
    }

    // Kodu atomik olarak tek seferde tüket
    const consumed = await query(
      `
      UPDATE support_access_requests
      SET used = TRUE, used_at = NOW(), ended_at = NOW()
      WHERE id = $1 AND used = FALSE
      RETURNING id
      `,
      [record.id]
    );
    if (consumed.rows.length === 0) {
      return res.status(400).json({
        error: 'Bu onay kodu zaten kullanılmış. Şifreyi tekrar görmek için yeni bir kod talep edin.',
      });
    }

    res.json({
      ok: true,
      email: targetUser.email,
      password: plainPassword,
      one_time: true,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
