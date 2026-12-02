import crypto from 'crypto';

export const LICENSE_BLOCK_SIZE = 512;
export const LICENSE_HEADER = 'BNLIC01|';
export const LICENSE_FOOTER = '|ENDLIC01';

export const PLAN_CONFIG = {
  trial30: {
    plan: 'trial30',
    prefix: 'BN-30D',
    durationDays: 30,
    label: '30 Gün Deneme',
    isTrial: true,
  },
  trial60: {
    plan: 'trial60',
    prefix: 'BN-60D',
    durationDays: 60,
    label: '60 Gün Deneme',
    isTrial: true,
  },
  unlimited: {
    plan: 'unlimited',
    prefix: 'BN-UNL',
    durationDays: 0,
    label: 'Sınırsız',
    isTrial: false,
  },
};

const KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomSegment(length = 4) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += KEY_ALPHABET[bytes[i] % KEY_ALPHABET.length];
  }
  return out;
}

/**
 * Plan tipine göre benzersiz lisans anahtarı üretir.
 * Örn: BN-30D-XXXX-XXXX-XXXX, BN-60D-XXXX-XXXX-XXXX, BN-UNL-XXXX-XXXX-XXXX
 */
export function generateLicenseKey(plan) {
  const config = PLAN_CONFIG[plan];
  if (!config) {
    throw new Error(`Geçersiz plan: ${plan}`);
  }
  return `${config.prefix}-${randomSegment(4)}-${randomSegment(4)}-${randomSegment(4)}`;
}

/**
 * Şifreyi masaüstü uygulaması ile birebir uyumlu SHA-256 hex (küçük harf) formatında hashler.
 */
export function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password), 'utf8').digest('hex').toLowerCase();
}

/**
 * E-posta adresini normalize eder.
 */
export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/**
 * Basit ve güvenilir e-posta format kontrolü.
 */
export function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized) && normalized.length <= 160;
}

/**
 * Inno Setup kurulum dosyasının sonuna eklenecek TAM 512 byte ASCII lisans bloğunu üretir.
 *
 * Format:
 *   BNLIC01|<Base64(UTF-8 JSON)>|<boşluk doldurma>|ENDLIC01
 * JSON:
 *   {"k":"<license_key>","e":"<email>","p":"<trial30|trial60|unlimited>","d":<30|60|0>}
 */
export function buildLicenseBlock({ licenseKey, email, plan, durationDays }) {
  const payload = JSON.stringify({
    k: licenseKey,
    e: email,
    p: plan,
    d: Number(durationDays),
  });

  const base64Payload = Buffer.from(payload, 'utf8').toString('base64');
  const separator = '|';

  const fixedLength =
    LICENSE_HEADER.length + base64Payload.length + separator.length + LICENSE_FOOTER.length;

  if (fixedLength > LICENSE_BLOCK_SIZE) {
    throw new Error(
      `Lisans bloğu 512 byte sınırını aşıyor (${fixedLength} byte). E-posta adresi çok uzun.`
    );
  }

  const paddingLength = LICENSE_BLOCK_SIZE - fixedLength;
  const padding = ' '.repeat(paddingLength);

  const blockString = `${LICENSE_HEADER}${base64Payload}${separator}${padding}${LICENSE_FOOTER}`;
  const buffer = Buffer.from(blockString, 'ascii');

  if (buffer.length !== LICENSE_BLOCK_SIZE) {
    throw new Error(`Beklenen 512 byte yerine ${buffer.length} byte üretildi.`);
  }

  return buffer;
}

/**
 * 512 byte lisans bloğunu geri okuyup doğrular (test ve doğrulama amaçlı).
 */
export function parseLicenseBlock(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length !== LICENSE_BLOCK_SIZE) {
    throw new Error(`Blok tam ${LICENSE_BLOCK_SIZE} byte olmalıdır.`);
  }

  const text = buffer.toString('ascii');
  if (!text.startsWith(LICENSE_HEADER) || !text.endsWith(LICENSE_FOOTER)) {
    throw new Error('Geçersiz lisans bloğu başlık veya bitiş imzası.');
  }

  const inner = text.slice(LICENSE_HEADER.length, text.length - LICENSE_FOOTER.length);
  const sepIndex = inner.indexOf('|');
  if (sepIndex === -1) {
    throw new Error('Lisans bloğunda ayırıcı bulunamadı.');
  }

  const base64Part = inner.slice(0, sepIndex);
  const jsonString = Buffer.from(base64Part, 'base64').toString('utf8');
  return JSON.parse(jsonString);
}
