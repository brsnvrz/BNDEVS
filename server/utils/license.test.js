import assert from 'assert';
import {
  LICENSE_BLOCK_SIZE,
  LICENSE_FOOTER,
  LICENSE_HEADER,
  buildLicenseBlock,
  generateLicenseKey,
  hashPassword,
  parseLicenseBlock,
} from './license.js';

// 1. Lisans anahtarı formatları
assert.match(generateLicenseKey('trial30'), /^BN-30D-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
assert.match(generateLicenseKey('trial60'), /^BN-60D-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
assert.match(generateLicenseKey('unlimited'), /^BN-UNL-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

// 2. SHA-256 hex (lowercase) doğrulaması ('sifre123' ve 'password123')
const hash = hashPassword('sifre123');
assert.strictEqual(hash.length, 64);
assert.strictEqual(hash, hash.toLowerCase());
assert.strictEqual(
  hash,
  '18e8df240ddd4e8b778961056ae40b65a3417c0e806410a66c66775c7b7152a3'
);
assert.strictEqual(
  hashPassword('password123'),
  'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f'
);

// 3. 512 byte lisans bloğu doğrulaması (tüm planlar)
for (const [plan, days] of [
  ['trial30', 30],
  ['trial60', 60],
  ['unlimited', 0],
]) {
  const key = generateLicenseKey(plan);
  const email = 'baris.nevruz@bndevs.com';
  const block = buildLicenseBlock({
    licenseKey: key,
    email,
    plan,
    durationDays: days,
  });

  assert.strictEqual(block.length, LICENSE_BLOCK_SIZE, 'Blok tam 512 byte olmalı');
  const ascii = block.toString('ascii');
  assert.ok(ascii.startsWith(LICENSE_HEADER), 'Başlangıç BNLIC01| olmalı');
  assert.ok(ascii.endsWith(LICENSE_FOOTER), 'Bitiş |ENDLIC01 olmalı');

  const parsed = parseLicenseBlock(block);
  assert.deepStrictEqual(parsed, {
    k: key,
    e: email,
    p: plan,
    d: days,
  });
}

console.log('OK: Tüm 512 byte lisans bloğu, anahtar ve SHA-256 testleri başarıyla geçti!');
