import fs from 'fs';
import path from 'path';

/**
 * Kurulum .exe dosyasını bellek şişirmeden stream eder ve sonuna
 * tam 512 byte'lık lisans bloğunu ekler.
 */
export function streamExeWithLicense({
  res,
  filePath,
  downloadFilename,
  licenseBlock,
  licenseKey,
}) {
  return new Promise((resolve, reject) => {
    fs.stat(filePath, (statErr, stats) => {
      if (statErr || !stats.isFile()) {
        return reject(new Error('Kurulum dosyası sunucuda bulunamadı.'));
      }

      const safeFilename = path
        .basename(downloadFilename || path.basename(filePath))
        .replace(/[^a-zA-Z0-9._-]/g, '_');

      const totalSize = stats.size + licenseBlock.length;

      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('Content-Length', String(totalSize));
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (licenseKey) {
        res.setHeader('X-License-Key', licenseKey);
        res.setHeader('Access-Control-Expose-Headers', 'X-License-Key, Content-Disposition');
      }

      const readStream = fs.createReadStream(filePath, { highWaterMark: 1024 * 256 });

      const cleanup = () => {
        if (!readStream.destroyed) {
          readStream.destroy();
        }
      };

      res.on('close', () => {
        if (!res.writableEnded) {
          cleanup();
        }
      });

      readStream.on('error', (err) => {
        cleanup();
        if (!res.headersSent) {
          reject(err);
        } else {
          res.destroy(err);
          resolve();
        }
      });

      readStream.on('end', () => {
        res.end(licenseBlock, () => {
          resolve();
        });
      });

      readStream.pipe(res, { end: false });
    });
  });
}
