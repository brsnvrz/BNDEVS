import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Download,
  Lock,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import { api, formatBytes, formatDate } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { localizeProduct } from '../i18n/localize.js';
import DownloadModal from '../components/DownloadModal.jsx';
import {
  PageTransition,
  TiltSpotlightCard,
  MagneticWrap,
} from '../components/fx/MotionPrimitives.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const { user, openAuthModal } = useAuth();
  const { lang, langInfo, t } = useLanguage();
  const [rawProduct, setRawProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDownload, setShowDownload] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getProduct(slug)
      .then((data) => setRawProduct(data.product))
      .catch((err) => setError(err.message || t('productDetail.loadError')))
      .finally(() => setLoading(false));
  }, [slug, t]);

  function handleDownloadClick() {
    if (!user) {
      openAuthModal('register');
      return;
    }
    setShowDownload(true);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-800" />
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-slate-900" />
      </div>
    );
  }

  const product = localizeProduct(rawProduct, lang);

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="mt-4 text-2xl font-bold text-white">{t('productDetail.notFoundTitle')}</h1>
        <p className="mt-2 text-sm text-slate-400">{error || t('productDetail.notFoundDesc')}</p>
        <Link
          to="/urunler"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" /> {t('productDetail.backToProducts')}
        </Link>
      </div>
    );
  }

  const features = Array.isArray(product.features) ? product.features : [];

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Link
          to="/urunler"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {t('productDetail.allProducts')}
        </Link>

        {/* Header */}
        <TiltSpotlightCard className="mt-6 rounded-3xl p-5 sm:p-8 md:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
              {product.category}
            </span>
            {product.badge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 ring-1 ring-inset ring-cyan-500/30">
                <Sparkles className="h-3 w-3" /> {product.badge}
              </span>
            )}
            <span className="font-mono text-xs text-slate-400">v{product.version}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-slate-300">{product.tagline}</p>

          {product.description && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-400">
              {product.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-6 border-t border-slate-800/80 pt-5 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-cyan-400" />
              {t('productDetail.platform')}:{' '}
              <strong className="text-slate-200">{product.platform}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              {t('productDetail.autoLicenseCloud')}
            </span>
          </div>
        </TiltSpotlightCard>

        {/* Features */}
        {features.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-white">{t('productDetail.highlightsTitle')}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                  <span className="text-sm text-slate-200">{feat}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Single Download Section */}
        {product.has_licensing && (
          <section id="indir" className="mt-14">
            <div className="overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 p-5 sm:p-8 md:p-10">
              <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                    <HardDrive className="h-3.5 w-3.5" />
                    {t('productDetail.officialInstaller')}
                  </span>
                  <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                    {t('productDetail.downloadTitle', { name: product.name })}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {t('productDetail.downloadDesc')}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs text-slate-400">
                    <span>
                      {t('productDetail.version')}: v{product.version}
                    </span>
                    <span>•</span>
                    <span>
                      {t('productDetail.size')}:{' '}
                      {product.installer_size
                        ? formatBytes(product.installer_size)
                        : t('productDetail.sizePending')}
                    </span>
                    {product.installer_updated_at && (
                      <>
                        <span>•</span>
                        <span>
                          {t('productDetail.updated')}:{' '}
                          {formatDate(product.installer_updated_at, langInfo.locale)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-stretch gap-3 sm:min-w-[270px]">
                  {product.installer_available ? (
                    <>
                      <MagneticWrap className="w-full">
                        <button
                          type="button"
                          onClick={handleDownloadClick}
                          className="shimmer-btn relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-cyan-500 px-7 py-4 text-base font-bold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:bg-cyan-400"
                        >
                          {user ? <Download className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                          {user ? t('productDetail.downloadNow') : t('productDetail.authToDownload')}
                        </button>
                      </MagneticWrap>
                      {!user && (
                        <p className="text-center text-xs text-slate-400">
                          {t('productDetail.membersOnly')}
                        </p>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-7 py-4 text-sm font-semibold text-slate-500"
                    >
                      <Download className="h-4 w-4" />
                      {t('productDetail.notUploadedYet')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {showDownload && (
          <DownloadModal product={product} onClose={() => setShowDownload(false)} />
        )}
      </div>
    </PageTransition>
  );
}
