import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { clearAdminCookie } from './adminAuth.js';

export const USER_COOKIE_NAME = 'bndevs_user_session';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'bndevs-default-dev-secret-change-in-prod';
}

function getPasswordEncryptionKey() {
  const secret =
    process.env.PASSWORD_ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    'bndevs-default-dev-secret-change-in-prod';
  return crypto.createHash('sha256').update(`bndevs-pw-enc:${secret}`).digest();
}

export function encryptUserPassword(password) {
  const key = getPasswordEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(String(password), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptUserPassword(payload) {
  if (!payload || typeof payload !== 'string') return null;
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;
  try {
    const [, ivHex, tagHex, dataHex] = parts;
    const key = getPasswordEncryptionKey();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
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

export function signUserToken(user, options = {}) {
  const { expiresIn = '7d', impersonation = null } = options;
  return jwt.sign(
    {
      role: 'user',
      userId: user.id,
      email: user.email,
      fullName: user.full_name || '',
      userRole: user.role || (user.isAdmin ? 'admin' : 'user'),
      isAdmin: impersonation ? false : Boolean(user.isAdmin),
      ...(impersonation ? { impersonation } : {}),
    },
    getJwtSecret(),
    { expiresIn }
  );
}

export function setUserCookie(res, token, maxAgeMs = 7 * 24 * 60 * 60 * 1000) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(USER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge: maxAgeMs,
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
    const impersonation = decoded.impersonation || null;
    return {
      id: decoded.userId,
      email: decoded.email,
      full_name: decoded.fullName || '',
      role: decoded.userRole || (decoded.isAdmin ? 'admin' : 'user'),
      isAdmin: impersonation ? false : Boolean(decoded.isAdmin),
      ...(impersonation ? { impersonation } : {}),
    };
  } catch {
    return null;
  }
}

export async function requireUser(req, res, next) {
  const user = getOptionalUser(req);
  if (!user) {
    return res.status(401).json({
      error: 'İndirme yapabilmek için önce BNDEVS hesabınızla giriş yapmalı veya kayıt olmalısınız.',
      code: 'AUTH_REQUIRED',
    });
  }

  if (user.id > 0) {
    try {
      const userRes = await query(
        `SELECT id, email, full_name, role, is_suspended, suspended_reason FROM users WHERE id = $1 LIMIT 1`,
        [user.id]
      );
      if (userRes.rows.length === 0) {
        clearUserCookie(res);
        if (!user.impersonation) {
          clearAdminCookie(res);
        }
        return res.status(401).json({
          error: 'Hesabınız bulunamadı. Lütfen tekrar giriş yapın.',
          code: 'AUTH_REQUIRED',
        });
      }
      const dbUser = userRes.rows[0];
      if (dbUser.is_suspended && !user.impersonation) {
        clearUserCookie(res);
        clearAdminCookie(res);
        return res.status(403).json({
          error: dbUser.suspended_reason
            ? `Hesabınız askıya alınmıştır. Sebep: ${dbUser.suspended_reason}`
            : 'Hesabınız askıya alınmıştır. Destek için yönetici ile iletişime geçin.',
          code: 'ACCOUNT_SUSPENDED',
        });
      }
      user.role = dbUser.role || 'user';
      user.isAdmin = user.impersonation ? false : user.role === 'admin';
      user.full_name = dbUser.full_name || '';
    } catch (err) {
      return next(err);
    }
  }

  req.user = user;
  return next();
}
