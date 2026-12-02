import app, { ensureDbReady } from './app.js';

const PORT = Number(process.env.PORT || 3000);

async function start() {
  try {
    await ensureDbReady();
  } catch (err) {
    console.error('[DB] Başlatma hatası:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`[BNDEVS] Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
  });
}

start();
