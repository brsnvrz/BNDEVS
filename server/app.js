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

// Serverless (Vercel) ve normal sunucu için tek seferlik güvenli DB başlatma
let dbInitPromise = null;
export function ensureDbReady() {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase().catch((err) => {
      dbInitPromise = null;
      console.error('[DB] Başlatma hatası:', err.message);
      throw err;
    });
  }
  return dbInitPromise;
}

app.use('/api', async (req, _res, next) => {
  if (req.path === '/health') return next();
  try {
    await ensureDbReady();
  } catch {
    // Hata rota seviyesinde veya DB_NOT_CONFIGURED olarak işlenir
  }
  next();
});

// API rotaları
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Yerel / VPS production ortamında derlenmiş React arayüzünü sun
if (!process.env.VERCEL && fs.existsSync(CLIENT_DIST)) {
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
        'Veritabanı bağlantısı henüz yapılandırılmamış. Lütfen ortam değişkenlerine DATABASE_URL ekleyin.',
    });
  }

  console.error('[API ERROR]', err);
  if (!res.headersSent) {
    res.status(err.status || 500).json({
      error: err.message || 'Sunucuda beklenmeyen bir hata oluştu.',
    });
  }
});

export default app;
