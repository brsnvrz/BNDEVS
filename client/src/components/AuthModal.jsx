import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  KeyRound,
  User,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Send,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function AuthModal() {
  const { modalOpen, modalMode, setModalMode, closeAuthModal, setUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [codeSent, setCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [info, setInfo] = useState('');
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');

  const [admin2FA, setAdmin2FA] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminCode, setAdminCode] = useState('');

  useEffect(() => {
    if (modalOpen) {
      setError('');
      setInfo('');
      setDevCode('');
      setAdmin2FA(false);
      setAdminCode('');
    }
  }, [modalOpen, modalMode]);

  if (!modalOpen) return null;

  async function handleSendCode() {
    setError('');
    setInfo('');
    setDevCode('');
    if (!email.trim()) {
      setError(t('authModal.errEmailRequired'));
      return;
    }
    setSendingCode(true);

    try {
      const res = await api.authSendCode(email);
      setCodeSent(true);
      setInfo(t('authModal.infoCodeSent'));
      if (res.devCode) {
        setDevCode(res.devCode);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSendingCode(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError(t('authModal.errPasswordShort'));
      return;
    }
    if (password !== passwordConfirm) {
      setError(t('authModal.errPasswordMismatch'));
      return;
    }
    if (!/^\d{6}$/.test(code.trim())) {
      setError(t('authModal.errCodeInvalid'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.authRegister({
        email,
        code,
        password,
        full_name: fullName,
      });
      setUser(res.user);
      setCodeSent(false);
      setCode('');
      setPassword('');
      setPasswordConfirm('');
      closeAuthModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setDevCode('');
    setSubmitting(true);

    try {
      const res = await api.authLogin({ email, password });

      if (res.requiresAdmin2FA) {
        setAdmin2FA(true);
        setAdminEmail(res.email || email);
        setInfo(t('authModal.infoAdminCodeSent'));
        if (res.devCode) {
          setDevCode(res.devCode);
        }
        return;
      }

      setUser(res.user);
      setPassword('');
      closeAuthModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyAdmin2FA(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await api.authAdminVerifyCode({
        email: adminEmail,
        code: adminCode,
      });
      setUser(res.user);
      setPassword('');
      setAdminCode('');
      setAdmin2FA(false);
      closeAuthModal();
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/80 p-3 py-6 backdrop-blur-sm sm:items-center sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setModalMode('login');
                setAdmin2FA(false);
                setError('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                modalMode === 'login'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {t('authModal.login')}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('register');
                setAdmin2FA(false);
                setError('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                modalMode === 'register'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {t('authModal.register')}
            </button>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label={t('authModal.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p>{info}</p>
                {devCode && (
                  <p className="mt-1 font-mono text-cyan-300">
                    {t('authModal.devCodeLabel')} <strong>{devCode}</strong>
                  </p>
                )}
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {modalMode === 'login' && admin2FA ? (
              <motion.form
                key="admin-2fa"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                onSubmit={handleVerifyAdmin2FA}
                className="space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{t('authModal.admin2faTitle')}</h3>
                    <p className="text-xs text-slate-400">{adminEmail}</p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t('authModal.admin2faCodeLabel')}
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      value={adminCode}
                      onChange={(e) => setAdminCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="w-full rounded-xl border border-cyan-500/40 bg-slate-950 py-3 pl-10 pr-4 font-mono text-base tracking-[0.4em] text-cyan-300 placeholder-slate-600 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  {submitting ? t('authModal.admin2faVerifying') : t('authModal.admin2faSubmit')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAdmin2FA(false);
                    setError('');
                    setInfo('');
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> {t('authModal.backToLogin')}
                </button>
              </motion.form>
            ) : modalMode === 'login' ? (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                onSubmit={handleLogin}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-white">{t('authModal.loginTitle')}</h3>
                  <p className="mt-1 text-xs text-slate-400">{t('authModal.loginDesc')}</p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t('authModal.emailLabel')}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('authModal.emailPlaceholder')}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t('authModal.passwordLabel')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      tabIndex={-1}
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  {submitting ? t('authModal.checking') : t('authModal.login')}
                </button>

                <p className="text-center text-xs text-slate-400">
                  {t('authModal.noAccount')}{' '}
                  <button
                    type="button"
                    onClick={() => setModalMode('register')}
                    className="font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    {t('authModal.registerAction')}
                  </button>
                </p>
              </motion.form>
            ) : (
              <motion.form
                key="register"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                onSubmit={handleRegister}
                className="space-y-3.5"
              >
                <div>
                  <h3 className="text-lg font-bold text-white">{t('authModal.registerTitle')}</h3>
                  <p className="mt-1 text-xs text-slate-400">{t('authModal.registerDesc')}</p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {t('authModal.fullNameLabel')}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t('authModal.fullNamePlaceholder')}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {t('authModal.emailRequiredLabel')}
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('authModal.emailPlaceholder')}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendCode}
                      disabled={sendingCode}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500 hover:text-slate-950 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {sendingCode
                        ? t('authModal.sending')
                        : codeSent
                          ? t('authModal.resendCode')
                          : t('authModal.sendCode')}
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      {t('authModal.passwordMinLabel')}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-9 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                        tabIndex={-1}
                      >
                        {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      {t('authModal.passwordConfirmLabel')}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={passwordConfirm}
                        onChange={(e) => setPasswordConfirm(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {t('authModal.codeLabel')}
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder={
                        codeSent
                          ? t('authModal.codePlaceholderSent')
                          : t('authModal.codePlaceholderIdle')
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 font-mono text-sm tracking-[0.28em] text-cyan-300 placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  {submitting ? t('authModal.registering') : t('authModal.verifyAndRegister')}
                </button>

                <p className="text-center text-xs text-slate-400">
                  {t('authModal.hasAccount')}{' '}
                  <button
                    type="button"
                    onClick={() => setModalMode('login')}
                    className="font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    {t('authModal.loginAction')}
                  </button>
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
