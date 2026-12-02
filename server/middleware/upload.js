import fs from 'fs';
import path from 'path';
import multer from 'multer';

export function getUploadDir() {
  const configured =
    process.env.UPLOAD_DIR ||
    (process.env.VERCEL ? '/tmp/bndevs-installers' : 'uploads/installers');
  const absoluteDir = path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);

  if (!fs.existsSync(absoluteDir)) {
    fs.mkdirSync(absoluteDir, { recursive: true });
  }
  return absoluteDir;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, getUploadDir());
  },
  filename: (req, file, cb) => {
    const productId = String(req.params.productId || 'prod').replace(/[^0-9a-zA-Z_-]/g, '');
    const plan = String(req.params.plan || 'pkg').replace(/[^0-9a-zA-Z_-]/g, '');
    const ext = path.extname(file.originalname || '.exe').toLowerCase() || '.exe';
    const stamp = Date.now();
    cb(null, `product_${productId}_${plan}_${stamp}${ext}`);
  },
});

export const installerUpload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2 GB'a kadar stream destekli
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext !== '.exe') {
      return cb(new Error('Yalnızca .exe uzantılı kurulum dosyaları yüklenebilir.'));
    }
    cb(null, true);
  },
});
