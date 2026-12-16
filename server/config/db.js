import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

let pool = null;

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getPool() {
  if (!isDatabaseConfigured()) {
    const err = new Error('DATABASE_URL tanımlanmamış. Lütfen .env dosyasını yapılandırın.');
    err.code = 'DB_NOT_CONFIGURED';
    throw err;
  }

  if (!pool) {
    const connectionString = process.env.DATABASE_URL.trim();
    const isLocal =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    pool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('[DB] Beklenmeyen bağlantı havuzu hatası:', err.message);
    });
  }

  return pool;
}

export async function query(text, params) {
  const db = getPool();
  return db.query(text, params);
}

export async function initDatabase() {
  if (!isDatabaseConfigured()) {
    console.warn(
      '[DB] UYARI: DATABASE_URL ayarlanmamış. Veritabanı işlemleri için .env dosyasına Neon DB bağlantınızı ekleyin.'
    );
    return false;
  }

  const db = getPool();

  // 1. Mevcut masaüstü uygulaması ile birebir uyumlu licenses tablosu
  await db.query(`
    CREATE TABLE IF NOT EXISTS licenses (
      id SERIAL PRIMARY KEY,
      license_key TEXT UNIQUE NOT NULL,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT 'trial30',
      duration_days INTEGER NOT NULL DEFAULT 30,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      activated_at TIMESTAMPTZ,
      expires_at TIMESTAMPTZ,
      last_check_at TIMESTAMPTZ,
      machine_id TEXT,
      revoked_reason TEXT
    );
  `);

  const productIdColRes = await db.query(`
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'licenses' AND column_name = 'product_id'
    LIMIT 1
  `);
  const needsLicenseProductBackfill = productIdColRes.rows.length === 0;

  // 2. Çok ürünlü yapı için products tablosu
  await db.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      features JSONB NOT NULL DEFAULT '[]'::jsonb,
      version TEXT NOT NULL DEFAULT '1.0.0',
      category TEXT NOT NULL DEFAULT 'Masaüstü Yazılım',
      platform TEXT NOT NULL DEFAULT 'Windows (64-bit)',
      badge TEXT NOT NULL DEFAULT '',
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      has_licensing BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      default_plan TEXT NOT NULL DEFAULT 'trial30',
      installer_path TEXT,
      installer_filename TEXT,
      installer_size BIGINT,
      installer_updated_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Mevcut kurulumlar için yeni sütunları güvenle ekle
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS default_plan TEXT NOT NULL DEFAULT 'trial30';`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_path TEXT;`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_filename TEXT;`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_size BIGINT;`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_updated_at TIMESTAMPTZ;`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_storage TEXT NOT NULL DEFAULT 'local';`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_upload_id TEXT;`);
  await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS installer_chunk_count INTEGER NOT NULL DEFAULT 0;`);

  // Kurulum (.exe) dosyalarının Neon DB'de 2 MB'lık parçalar halinde kalıcı saklanması
  await db.query(`
    CREATE TABLE IF NOT EXISTS product_installer_chunks (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      upload_id TEXT NOT NULL,
      chunk_index INTEGER NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(product_id, upload_id, chunk_index)
    );
  `);
  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_installer_chunks_lookup
    ON product_installer_chunks (product_id, upload_id, chunk_index);
  `);

  // 3. Site üyelikleri (kayıt olmadan indirme yapılamaz)
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      is_verified BOOLEAN NOT NULL DEFAULT TRUE,
      is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
      suspended_reason TEXT,
      suspended_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ
    );
  `);
  await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';`);
  await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_suspended BOOLEAN NOT NULL DEFAULT FALSE;`);
  await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS suspended_reason TEXT;`);
  await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ;`);
  await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_enc TEXT;`);

  // 4. E-posta 6 haneli doğrulama kodları
  await db.query(`
    CREATE TABLE IF NOT EXISTS email_verifications (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      code TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 4b. KVKK uyumlu, kullanıcı onaylı tek seferlik destek erişimi talepleri & denetim kaydı
  await db.query(`
    CREATE TABLE IF NOT EXISTS support_access_requests (
      id SERIAL PRIMARY KEY,
      target_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      target_email TEXT NOT NULL,
      requested_by_admin_id INTEGER,
      requested_by_admin_email TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL DEFAULT '',
      code_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE,
      used_at TIMESTAMPTZ,
      session_expires_at TIMESTAMPTZ,
      ended_at TIMESTAMPTZ,
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_support_access_target_user
    ON support_access_requests (target_user_id, created_at DESC);
  `);
  await db.query(`
    ALTER TABLE support_access_requests
    ADD COLUMN IF NOT EXISTS purpose TEXT NOT NULL DEFAULT 'impersonate';
  `);

  // 5. İletişim formu mesajları
  await db.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'Genel',
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // 6. Referans Web Siteleri (Telefon önizleme vitrini)
  await db.query(`
    CREATE TABLE IF NOT EXISTS site_references (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT UNIQUE NOT NULL,
      badge TEXT NOT NULL DEFAULT 'Web Referansı',
      description TEXT NOT NULL DEFAULT '',
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const defaultRefs = [
    {
      name: 'Almir Mobilya',
      url: 'https://almir-mobilya.vercel.app',
      badge: 'Öne Çıkan Web Referansı',
      description:
        'Almir Mobilya için geliştirilen modern, mobil öncelikli ürün kataloğu ve dijital vitrin platformu. Ziyaretçilerin mobilya koleksiyonlarını hızlı, akıcı ve yüksek görsel kaliteyle inceleyebilmesi için tasarlandı.',
      highlights: [
        'Mobil ve masaüstü cihazlara tam uyumlu modern vitrin arayüzü',
        'Hızlı kategori ve ürün katalog görünümü',
        'Yüksek hız ve düşük gecikme için optimize edilmiş modern dağıtım',
        'Marka kimliğine özel sade, premium tasarım dili',
      ],
      sort_order: 1,
    },
    {
      name: 'Hilal Alüminyum',
      url: 'https://hilal-aluminyum.vercel.app',
      badge: 'Kurumsal Web Referansı',
      description:
        'Hilal Alüminyum için hazırlanan kurumsal ürün kataloğu ve dijital vitrin sitesi. Alüminyum profil, doğrama ve yapı çözümlerini mobil uyumlu hızlı bir katalog deneyimiyle sunar.',
      highlights: [
        'Alüminyum sistem ve ürün grupları için temiz katalog vitrini',
        'Mobil cihazlarda akıcı gezinme ve hızlı sayfa yüklenmesi',
        'Kurumsal kimliğe uygun profesyonel arayüz tasarımı',
        'Modern bulut altyapısı üzerinde kesintisiz yayın',
      ],
      sort_order: 2,
    },
  ];

  for (const ref of defaultRefs) {
    await db.query(
      `
      INSERT INTO site_references (name, url, badge, description, highlights, is_active, sort_order)
      VALUES ($1, $2, $3, $4, $5::jsonb, TRUE, $6)
      ON CONFLICT (url) DO NOTHING
      `,
      [ref.name, ref.url, ref.badge, ref.description, JSON.stringify(ref.highlights), ref.sort_order]
    );
  }

  // 3. Ürün indirme paketleri & .exe kurulum dosyaları tablosu
  await db.query(`
    CREATE TABLE IF NOT EXISTS product_packages (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      plan TEXT NOT NULL CHECK (plan IN ('trial30', 'trial60', 'unlimited')),
      label TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      file_path TEXT,
      original_filename TEXT,
      file_size BIGINT,
      version TEXT NOT NULL DEFAULT '1.0.0',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(product_id, plan)
    );
  `);

  // İlk aktif ürün: Şantiye Uygulaması (seed)
  const existing = await db.query(
    `SELECT id FROM products WHERE slug = $1 LIMIT 1`,
    ['santiye-uygulamasi']
  );

  let santiyeId;
  if (existing.rows.length === 0) {
    const inserted = await db.query(
      `
      INSERT INTO products (
        slug, name, tagline, description, features, version,
        category, platform, badge, is_featured, is_active, has_licensing, sort_order
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id
      `,
      [
        'santiye-uygulamasi',
        'Şantiye Uygulaması',
        'İnşaat ve saha operasyonlarınız için uçtan uca masaüstü yönetim platformu.',
        'Şantiye Uygulaması; günlük saha raporları, hakediş takibi, malzeme/stok kontrolü, taşeron puantajı ve maliyet analizlerini tek bir hızlı masaüstü uygulamasında birleştirir. Otomatik lisanslama ve bulut senkronizasyon desteğiyle şantiye ekiplerinizin verimliliğini artırır.',
        JSON.stringify([
          'Günlük Şantiye Defteri & Saha İlerleme Raporları',
          'Hakediş, Metraj ve Maliyet Takibi',
          'Personel & Taşeron Puantaj Yönetimi',
          'Malzeme, Demirbaş ve Stok Kontrol Modülü',
          'Tek Tıkla PDF / Excel Rapor Çıktıları',
          'Otomatik Gömülü Lisans & Güvenli Bulut Doğrulama',
        ]),
        '1.0.0',
        'İnşaat & Mühendislik',
        'Windows 10 / 11 (64-bit)',
        'Amiral Gemisi',
        true,
        true,
        true,
        1,
      ]
    );
    santiyeId = inserted.rows[0].id;
  } else {
    santiyeId = existing.rows[0].id;
  }

  // Şantiye Uygulaması için varsayılan 3 paket slotunu garanti altına al
  const defaultPackages = [
    {
      plan: 'trial30',
      label: '30 Gün Deneme',
      duration_days: 30,
      description: 'Tüm modülleri 30 gün boyunca ücretsiz deneyin. Her e-posta için 1 deneme hakkı.',
    },
    {
      plan: 'trial60',
      label: '60 Gün Deneme',
      duration_days: 60,
      description: 'Genişletilmiş 60 günlük değerlendirme paketi. Her e-posta için 1 deneme hakkı.',
    },
    {
      plan: 'unlimited',
      label: 'Sınırsız Lisans',
      duration_days: 0,
      description: 'Süre kısıtlaması olmadan tam erişim ve öncelikli güncelleme desteği.',
    },
  ];

  for (const pkg of defaultPackages) {
    await db.query(
      `
      INSERT INTO product_packages (product_id, plan, label, duration_days, description, is_active)
      VALUES ($1, $2, $3, $4, $5, TRUE)
      ON CONFLICT (product_id, plan) DO NOTHING
      `,
      [santiyeId, pkg.plan, pkg.label, pkg.duration_days, pkg.description]
    );
  }

  // Lisansları uygulama/ürün bazlı ilişkilendirmek için product_id sütunu
  await db.query(`
    ALTER TABLE licenses
    ADD COLUMN IF NOT EXISTS product_id INTEGER REFERENCES products(id) ON DELETE SET NULL;
  `);
  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_licenses_product_id ON licenses (product_id);
  `);
  if (needsLicenseProductBackfill && santiyeId) {
    await db.query(
      `UPDATE licenses SET product_id = $1 WHERE product_id IS NULL`,
      [santiyeId]
    );
  }

  console.log('[DB] Neon PostgreSQL bağlantısı ve tablolar hazır.');
  return true;
}
