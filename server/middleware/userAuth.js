import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const USER_COOKIE_NAME = 'bndevs_user_session';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'bndevs-default-dev-secret-change-in-prod';
}

export function hashUserPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyUserPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signUserToken(user) {
  return jwt.sign(
    {
      role: 'user',
      userId: user.id,
      email: user.email,
      fullName: user.full_name || '',
      isAdmin: Boolean(user.isAdmin),
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function setUserCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(USER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearUserCookie(res) {
  res.clearCookie(USER_COOKIE_NAME, { path: '/' });
}

export function getOptionalUser(req) {
  const token = req.cookies?.[USER_COOKIE_NAME];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'user') return null;
    return {
      id: decoded.userId,
      email: decoded.email,
      full_name: decoded.fullName || '',
      isAdmin: Boolean(decoded.isAdmin),
    };
  } catch {
    return null;
  }
}

export function requireUser(req, res, next) {
  const user = getOptionalUser(req);
  if (!user) {
    return res.status(401).json({
      error: 'İndirme yapabilmek için önce BNDEVS hesabınızla giriş yapmalı veya kayıt olmalısınız.',
      code: 'AUTH_REQUIRED',
    });
  }
  req.user = user;
  return next();
}
