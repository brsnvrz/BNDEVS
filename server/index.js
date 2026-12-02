import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { initDatabase } from './config/db.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CLIENT_DIST = path.join(ROOT_DIR, 'client', 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

if (process.env.NODE_ENV !== 'production') {
  app.use(
    cors({
      origin: 'http://localhost:5173',
      credentials: true,
    })
  );
}

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// API rotaları
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Production ortamında derlenmiş React arayüzünü sun
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

// Merkezi hata yakalayıcı
app.use((err, _req, res, _next) => {
  if (err?.code === 'DB_NOT_CONFIGURED') {
    return res.status(503).json({
      error:
        'Veritabanı bağlantısı henüz yapılandırılmamış. Lütfen .env dosyasına DATABASE_URL ekleyin.',
    });
  }

  console.error('[API ERROR]', err);
  if (!res.headersSent) {
    res.status(err.status || 500).json({
      error: err.message || 'Sunucuda beklenmeyen bir hata oluştu.',
    });
  }
});

async function start() {
  try {
    await initDatabase();
  } catch (err) {
    console.error('[DB] Başlatma hatası:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`[BNDEVS] Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
  });
}

start();
