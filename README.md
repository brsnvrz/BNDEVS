# BNDEVS — Çok Ürünlü Yazılım & Lisans Dağıtım Platformu

**BNDEVS** (Barış Nevruz) için geliştirilmiş çok ürünlü kurumsal yazılım vitrini, otomatik 512 byte gömülü lisanslı `.exe` dağıtım sistemi ve Admin Paneli.

## Özellikler

- **Çok Ürünlü Marka Sitesi:** Ana sayfa (`/`), ürün kataloğu (`/urunler`) ve ürün detay/indirme sayfaları (`/urunler/:slug`). İlk aktif ürün: **Şantiye Uygulaması** (`/urunler/santiye-uygulamasi`).
- **1 E-posta = 1 Deneme Kuralı:** `trial30` ve `trial60` paketlerinde aynı e-posta ile ikinci deneme indirmesi veritabanı kilidi (advisory lock) ile engellenir. `unlimited` paketinde izin verilir.
- **512 Byte Gömülü Lisans Bloğu:** Seçilen `.exe` kurulum dosyası bellek tüketmeden stream edilir ve sonuna Inno Setup ile tam uyumlu 512 byte ASCII blok (`BNLIC01|<Base64(JSON)>|<boşluklar>|ENDLIC01`) eklenir.
- **Neon DB (`licenses`) Tam Uyumluluğu:** Masaüstü uygulamasının kullandığı `licenses` tablosunu ve SHA-256 hex (küçük harf) şifre hash standardını birebir kullanır.
- **Admin Paneli (`/admin`):**
  - `.env` içindeki `ADMIN_PASSWORD` ile korunan oturum.
  - Ürün ekleme/düzenleme, `trial30`/`trial60`/`unlimited` paketleri için büyük `.exe` stream yükleme.
  - Lisans istatistikleri, arama/filtreleme, manuel lisans ekleme ve **Tek Tıkla Kill Switch** (`is_active = FALSE` + `revoked_reason`).

## Kurulum & Çalıştırma

1. `.env` dosyasını düzenleyin (`.env.example` dosyasını referans alabilirsiniz):
   ```env
   DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
   ADMIN_PASSWORD=guclu-bir-admin-sifresi
   JWT_SECRET=uzun-rastgele-bir-anahtar
   PORT=3000
   ```
2. Bağımlılıkları yükleyin (zaten yüklendiyse atlayabilirsiniz):
   ```bash
   npm install
   npm --prefix client install
   ```
3. Geliştirme ortamında çalıştırın:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000`
4. Canlı (Production) derleme ve başlatma:
   ```bash
   npm run build
   npm start
   ```
   Production modunda tek port (`PORT`) üzerinden hem API hem de derlenmiş React arayüzü sunulur.

## Testler

512 byte lisans bloğu, anahtar formatı ve SHA-256 hash doğrulamasını çalıştırmak için:
```bash
npm run test:license
```
