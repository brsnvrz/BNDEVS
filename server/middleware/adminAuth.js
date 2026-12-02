import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const ADMIN_COOKIE_NAME = 'bndevs_admin_session';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'bndevs-default-dev-secret-change-in-prod';
}

export function verifyAdminPassword(inputPassword) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || !inputPassword) return false;

  const a = Buffer.from(String(inputPassword), 'utf8');
  const b = Buffer.from(String(expected), 'utf8');
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

export function signAdminToken() {
  return jwt.sign({ role: 'admin', iss: 'bndevs' }, getJwtSecret(), {
    expiresIn: '12h',
  });
}

export function setAdminCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAdminCookie(res) {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
}

export function requireAdmin(req, res, next) {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Yönetici oturumu gerekli.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Yetkisiz erişim.' });
    }
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Oturum süresi doldu veya geçersiz.' });
  }
}
