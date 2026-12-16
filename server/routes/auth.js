import crypto from 'crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { query } from '../config/db.js';
import { isValidEmail, normalizeEmail } from '../utils/license.js';
import { isSmtpConfigured, sendVerificationCodeEmail } from '../utils/mailer.js';
import {
  clearAdminCookie,
  setAdminCookie,
  signAdminToken,
  verifyAdminPassword,
} from '../middleware/adminAuth.js';
import {
  clearUserCookie,
  encryptUserPassword,
  getOptionalUser,
  hashUserPassword,
  setUserCookie,
  signUserToken,
  verifyUserPassword,
} from '../middleware/userAuth.js';

const router = express.Router();

const codeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla kod isteği gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Çok fazla deneme yaptınız. Lütfen biraz bekleyin.' },
});

function getAdminEmail() {
  return normalizeEmail(process.env.ADMIN_EMAIL || '');
}

router.get('/me', async (req, res, next) => {
  try {
    const user = getOptionalUser(req);
    if (!user) {
      return res.json({ user: null });
    }

    if (user.id > 0) {
      const userRes = await query(
        `SELECT id, email, full_name, role, is_suspended FROM users WHERE id = $1 LIMIT 1`,
        [user.id]
      );
      if (userRes.rows.length === 0 || (userRes.rows[0].is_suspended && !user.impersonation)) {
        clearUserCookie(res);
        if (!user.impersonation) {
          clearAdminCookie(res);
        }
        return res.json({ user: null });
      }
      const dbUser = userRes.rows[0];
      const role = dbUser.role || 'user';
      const isAdmin = user.impersonation ? false : role === 'admin';
      if (!isAdmin && !user.impersonation) {
        clearAdminCookie(res);
      }
      return res.json({
        user: {
          id: dbUser.id,
          email: dbUser.email,
          full_name: dbUser.full_name || '',
          role,
          isAdmin,
          ...(user.impersonation ? { impersonation: user.impersonation } : {}),
        },
      });
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// 1. Adım (Kayıt): E-postaya 6 haneli doğrulama kodu gönder
router.post('/send-code', codeLimiter, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi girin.' });
    }

    const adminEmail = getAdminEmail();
    if (adminEmail && email === adminEmail) {
      return res.status(409).json({
        error: 'Bu e-posta yönetici hesabına aittir. Lütfen Giriş Yap ekranını kullanın.',
      });
    }

    const existingUser = await query(`SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`, [
      email,
    ]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'Bu e-posta adresi ile zaten kayıtlı bir hesap var. Lütfen giriş yapın.',
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await query(
      `UPDATE email_verifications SET used = TRUE WHERE LOWER(email) = $1 AND used = FALSE`,
      [email]
    );

    await query(
      `INSERT INTO email_verifications (email, code, expires_at) VALUES ($1, $2, $3)`,
      [email, code, expiresAt]
    );

    const mailResult = await sendVerificationCodeEmail(email, code);

    res.json({
      ok: true,
      smtpConfigured: isSmtpConfigured(),
      message: mailResult.delivered
        ? 'Doğrulama kodu e-posta adresinize gönderildi. (10 dakika geçerlidir)'
        : 'SMTP ayarları yapılmadığı için doğrulama kodu sunucu terminaline yazdırıldı.',
      ...(mailResult.devMode && process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// 2. Adım (Kayıt): Kodu doğrula ve şifre belirleyerek kaydol
router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const code = String(req.body?.code || '').trim();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.full_name || '').trim().slice(0, 80);

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Geçerli bir e-posta adresi girin.' });
    }
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Lütfen 6 haneli doğrulama kodunu eksiksiz girin.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Hesap şifresi en az 6 karakter olmalıdır.' });
    }

    const existingUser = await query(`SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`, [
      email,
    ]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Bu e-posta adresi zaten kayıtlı.' });
    }

    const verifyRes = await query(
      `
      SELECT id, code, expires_at
      FROM email_verifications
      WHERE LOWER(email) = $1 AND used = FALSE
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [email]
    );

    if (verifyRes.rows.length === 0) {
      return res.status(400).json({
        error: 'Doğrulama kodu bulunamadı. Lütfen önce e-postanıza kod gönderin.',
      });
    }

    const record = verifyRes.rows[0];
    if (new Date(record.expires_at) <= new Date()) {
      return res.status(400).json({
        error: 'Doğrulama kodunun süresi dolmuş. Lütfen yeni bir kod isteyin.',
      });
    }

    if (record.code !== code) {
      return res.status(400).json({ error: 'Doğrulama kodu hatalı.' });
    }

    await query(`UPDATE email_verifications SET used = TRUE WHERE id = $1`, [record.id]);

    const passwordHash = hashUserPassword(password);
    const passwordEnc = encryptUserPassword(password);
    const inserted = await query(
      `
      INSERT INTO users (email, password_hash, password_enc, full_name, role, is_verified, last_login_at)
      VALUES ($1, $2, $3, $4, 'user', TRUE, NOW())
      RETURNING id, email, full_name, role, created_at
      `,
      [email, passwordHash, passwordEnc, fullName]
    );

    const user = { ...inserted.rows[0], role: inserted.rows[0].role || 'user', isAdmin: false };
    const token = signUserToken(user);
    setUserCookie(res, token);

    res.status(201).json({ user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Bu e-posta adresi zaten kayıtlı.' });
    }
    next(err);
  }
});

// Birleşik Giriş Yap:
// - Eğer girilen e-posta & şifre ADMIN_EMAIL / ADMIN_PASSWORD ile eşleşirse e-postaya 6 haneli kod gönderir (2FA)
// - Normal kullanıcı ise doğrudan giriş yapar
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'E-posta ve şifre zorunludur.' });
    }

    const adminEmail = getAdminEmail();
    if (adminEmail && email === adminEmail) {
      if (!verifyAdminPassword(password)) {
        return res.status(401).json({ error: 'E-posta veya şifre hatalı.' });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      const tagEmail = `admin2fa:${email}`;

      await query(
        `UPDATE email_verifications SET used = TRUE WHERE email = $1 AND used = FALSE`,
        [tagEmail]
      );
      await query(
        `INSERT INTO email_verifications (email, code, expires_at) VALUES ($1, $2, $3)`,
        [tagEmail, code, expiresAt]
      );

      const mailResult = await sendVerificationCodeEmail(email, code);

      return res.json({
        requiresAdmin2FA: true,
        email,
        message: mailResult.delivered
          ? 'Yönetici doğrulama kodu e-posta adresinize gönderildi.'
          : 'SMTP ayarlı olmadığı için yönetici doğrulama kodu sunucu terminaline yazdırıldı.',
        ...(mailResult.devMode && process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
      });
    }

    const userRes = await query(
      `SELECT id, email, password_hash, full_name, role, is_suspended, suspended_reason FROM users WHERE LOWER(email) = $1 LIMIT 1`,
      [email]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'E-posta veya şifre hatalı.' });
    }

    const userRow = userRes.rows[0];
    if (!verifyUserPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'E-posta veya şifre hatalı.' });
    }

    if (userRow.is_suspended) {
      return res.status(403).json({
        error: userRow.suspended_reason
          ? `Hesabınız askıya alınmıştır. Sebep: ${userRow.suspended_reason}`
          : 'Hesabınız askıya alınmıştır. Destek için yönetici ile iletişime geçin.',
      });
    }

    const passwordEnc = encryptUserPassword(password);
    await query(
      `UPDATE users SET last_login_at = NOW(), password_enc = $2 WHERE id = $1`,
      [userRow.id, passwordEnc]
    );

    const role = userRow.role || 'user';
    const isAdmin = role === 'admin';
    const user = {
      id: userRow.id,
      email: userRow.email,
      full_name: userRow.full_name,
      role,
      isAdmin,
    };

    const token = signUserToken(user);
    setUserCookie(res, token);

    if (isAdmin) {
      const adminToken = signAdminToken({ userId: userRow.id, email: userRow.email });
      setAdminCookie(res, adminToken);
    } else {
      clearAdminCookie(res);
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Admin 2FA Kod Doğrulama (kod doğruysa hem admin hem user oturumu açılır)
router.post('/admin-verify-code', authLimiter, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const code = String(req.body?.code || '').trim();
    const adminEmail = getAdminEmail();

    if (!adminEmail || email !== adminEmail) {
      return res.status(403).json({ error: 'Geçersiz yönetici doğrulaması.' });
    }
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Lütfen 6 haneli doğrulama kodunu girin.' });
    }

    const tagEmail = `admin2fa:${email}`;
    const verifyRes = await query(
      `
      SELECT id, code, expires_at
      FROM email_verifications
      WHERE email = $1 AND used = FALSE
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [tagEmail]
    );

    if (verifyRes.rows.length === 0) {
      return res.status(400).json({
        error: 'Doğrulama kodu bulunamadı. Lütfen tekrar giriş yapın.',
      });
    }

    const record = verifyRes.rows[0];
    if (new Date(record.expires_at) <= new Date()) {
      return res.status(400).json({
        error: 'Doğrulama kodunun süresi dolmuş. Lütfen tekrar giriş yapın.',
      });
    }

    if (record.code !== code) {
      return res.status(400).json({ error: 'Doğrulama kodu hatalı.' });
    }

    await query(`UPDATE email_verifications SET used = TRUE WHERE id = $1`, [record.id]);

    const adminToken = signAdminToken();
    setAdminCookie(res, adminToken);

    const adminUser = {
      id: 0,
      email: adminEmail,
      full_name: 'BNDEVS Yönetici',
      role: 'super_admin',
      isAdmin: true,
    };
    const userToken = signUserToken(adminUser);
    setUserCookie(res, userToken);

    res.json({ ok: true, isAdmin: true, user: adminUser });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res) => {
  const currentUser = getOptionalUser(req);
  if (currentUser?.impersonation?.requestId) {
    await query(
      `UPDATE support_access_requests SET ended_at = NOW() WHERE id = $1 AND ended_at IS NULL`,
      [currentUser.impersonation.requestId]
    ).catch(() => {});
  }
  clearUserCookie(res);
  clearAdminCookie(res);
  res.json({ ok: true });
});

export default router;
