import React, { useState } from 'react';
import {
  X,
  Download,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  KeyRound,
} from 'lucide-react';
import { api, formatBytes } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function DownloadModal({ product, onClose }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setDownloadProgress(0);

    try {
      const res = await api.downloadProductInstaller(
        product.slug,
        {
          email,
          password,
        },
        (pct) => setDownloadProgress(pct)
      );
      setResult(res);
    } catch (err) {
      setError(err.message || t('downloadModal.genericError'));
    } finally {
      setLoading(false);
      setDownloadProgress(0);
    }
  }

  function handleCopy() {
    if (!result?.licenseKey) return;
    navigator.clipboard.writeText(result.licenseKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/80 p-3 py-6 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              {product.name}
            </p>
            <h3 className="text-lg font-bold text-white">{t('downloadModal.title')}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label={t('downloadModal.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div className="text-sm text-emerald-200">
                  <p className="font-semibold">{t('downloadModal.successTitle')}</p>
                  <p className="mt-1 text-xs text-emerald-300/80">
                    {t('downloadModal.successDesc', { filename: result.filename })}
                  </p>
                </div>
              </div>

              {result.licenseKey && (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs font-medium text-slate-400">
                    {t('downloadModal.licenseKeyLabel')}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <code className="font-mono text-sm font-semibold text-cyan-300">
                      {result.licenseKey}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" /> {t('downloadModal.copied')}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> {t('downloadModal.copy')}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                {t('downloadModal.ok')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3.5 text-xs text-slate-200">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <div>
                  <p className="leading-relaxed">
                    {t('downloadModal.infoLead')}
                    <strong>{t('downloadModal.infoBold')}</strong>
                    {t('downloadModal.infoTail')}
                  </p>
                  {product.installer_size && (
                    <p className="mt-2 font-mono text-[11px] text-cyan-300/80">
                      {t('downloadModal.installerSize', {
                        size: formatBytes(product.installer_size),
                        version: product.version,
                      })}
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t('downloadModal.emailLabel')}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('downloadModal.emailPlaceholder')}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t('downloadModal.passwordLabel')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('downloadModal.passwordPlaceholder')}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loading && downloadProgress > 0 && (
                <div>
                  <div className="mb-1 flex justify-between text-xs text-cyan-300">
                    <span>{t('downloadModal.downloading')}</span>
                    <span className="font-mono">{downloadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{ width: `${downloadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {loading
                  ? downloadProgress > 0
                    ? t('downloadModal.downloadingBtn', { pct: downloadProgress })
                    : t('downloadModal.creatingBtn')
                  : t('downloadModal.submitBtn')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
