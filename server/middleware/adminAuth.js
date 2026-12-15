import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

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

export function signAdminToken(payload = {}) {
  return jwt.sign(
    {
      role: 'admin',
      iss: 'bndevs',
      ...(payload.userId ? { userId: payload.userId } : {}),
      ...(payload.email ? { email: payload.email } : {}),
    },
    getJwtSecret(),
    {
      expiresIn: '12h',
    }
  );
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

export async function requireAdmin(req, res, next) {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Yönetici oturumu gerekli.' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch {
    return res.status(401).json({ error: 'Oturum süresi doldu veya geçersiz.' });
  }

  if (decoded.role !== 'admin') {
    return res.status(403).json({ error: 'Yetkisiz erişim.' });
  }

  if (decoded.userId) {
    try {
      const userRes = await query(
        `SELECT id, role, is_suspended FROM users WHERE id = $1 LIMIT 1`,
        [decoded.userId]
      );
      if (
        userRes.rows.length === 0 ||
        userRes.rows[0].role !== 'admin' ||
        userRes.rows[0].is_suspended
      ) {
        clearAdminCookie(res);
        return res.status(403).json({
          error: 'Yönetici yetkiniz kaldırılmış veya hesabınız askıya alınmış.',
        });
      }
    } catch (err) {
      return next(err);
    }
  }

  req.admin = decoded;
  return next();
}
