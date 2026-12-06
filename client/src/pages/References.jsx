import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone,
  Sparkles,
  RotateCcw,
  Lock,
  CheckCircle2,
  Layers,
  Wifi,
  BatteryCharging,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Shield,
  Eye,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { localizeReference } from '../i18n/localize.js';
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
} from '../components/fx/MotionPrimitives.jsx';

const FALLBACK_REFS = [
  {
    id: 1,
    name: 'Almir Mobilya',
    url: 'https://almir-mobilya.vercel.app',
    badge: 'Öne Çıkan Web Referansı',
    description: '',
    highlights: [],
  },
  {
    id: 2,
    name: 'Hilal Alüminyum',
    url: 'https://hilal-aluminyum.vercel.app',
    badge: 'Kurumsal Web Referansı',
    description: '',
    highlights: [],
  },
];

function displayHost(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export default function References() {
  const { lang, t } = useLanguage();
  const [rawReferences, setRawReferences] = useState(FALLBACK_REFS);
  const [index, setIndex] = useState(0);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    api
      .getReferences()
      .then((data) => {
        if (Array.isArray(data.references) && data.references.length > 0) {
          setRawReferences(data.references);
          setIndex(0);
        }
      })
      .catch(() => {
        // Fallback already in state
      });
  }, []);

  const references = useMemo(
    () => rawReferences.map((r) => localizeReference(r, lang)),
    [rawReferences, lang]
  );

  const current = references[index] || references[0];
  const hasMultiple = references.length > 1;

  function goTo(newIdx) {
    if (!references.length) return;
    const wrapped = (newIdx + references.length) % references.length;
    setIframeLoaded(false);
    setIndex(wrapped);
    setIframeKey((k) => k + 1);
  }

  function handleReload() {
    setIframeLoaded(false);
    setIframeKey((k) => k + 1);
  }

  const highlights = Array.isArray(current?.highlights) ? current.highlights : [];

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative border-b border-slate-800/70 bg-grid-pattern py-16 md:py-24">
          <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-600/18 blur-3xl animate-aurora-delayed" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3.5 py-1.5 text-xs font-semibold text-fuchsia-200">
                <Sparkles className="h-3.5 w-3.5" />
                {t('references.badge')}
              </span>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {t('references.title1')}{' '}
                <span className="animate-gradient-text">{t('references.title2')}</span>
              </h1>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="mt-4 max-w-2xl text-base text-slate-300">{t('references.desc')}</p>
            </Reveal>
          </div>
        </section>

        {/* Main Showcase */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left: Smartphone Mockup */}
            <Reveal className="flex w-full flex-col items-center lg:col-span-6">
              <motion.div
                initial={{ y: 16 }}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-full max-w-[330px] sm:max-w-[356px]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-[56px] bg-gradient-to-tr from-violet-500/35 via-fuchsia-500/25 to-sky-500/30 blur-2xl sm:-inset-6 sm:rounded-[64px]"
                />

                <div className="relative h-[560px] w-full rounded-[44px] border-[5px] border-slate-700 bg-slate-950 p-2 shadow-[0_30px_90px_rgba(0,0,0,0.85)] ring-1 ring-white/15 sm:h-[660px] sm:rounded-[52px] sm:border-[6px] sm:p-2.5">
                  <span className="hidden sm:block absolute -left-[9px] top-28 h-10 w-[3px] rounded-l bg-slate-600" />
                  <span className="hidden sm:block absolute -left-[9px] top-44 h-12 w-[3px] rounded-l bg-slate-600" />
                  <span className="hidden sm:block absolute -right-[9px] top-36 h-16 w-[3px] rounded-r bg-slate-600" />

                  <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[34px] bg-slate-950 sm:rounded-[40px]">
                    <div
                      dir="ltr"
                      className="relative z-20 flex h-10 shrink-0 items-center justify-between bg-slate-950 px-6 text-[11px] font-semibold text-slate-200"
                    >
                      <span>22:06</span>
                      <div className="h-5 w-24 rounded-full bg-black ring-1 ring-slate-800" />
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Wifi className="h-3.5 w-3.5" />
                        <BatteryCharging className="h-4 w-4 text-emerald-400" />
                      </div>
                    </div>

                    <div className="relative z-20 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-3 py-1.5 text-[10px]">
                      <span
                        dir="ltr"
                        className="inline-flex max-w-[190px] items-center gap-1 truncate font-mono text-cyan-300"
                      >
                        <Lock className="h-3 w-3 shrink-0 text-emerald-400" />
                        {displayHost(current.url)}
                      </span>
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-300">
                        {t('references.catalogPreview')}
                      </span>
                    </div>

                    <div className="relative flex-1 overflow-hidden bg-white">
                      {!iframeLoaded && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950 text-xs text-slate-400">
                          <div className="h-7 w-7 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                          <span className="mt-3">
                            {t('references.loading', { name: current.name })}
                          </span>
                        </div>
                      )}

                      <div
                        title={t('references.menuLockedTitle')}
                        className="absolute inset-x-0 top-0 z-10 flex h-14 cursor-not-allowed items-start justify-end p-1.5"
                      >
                        <span className="pointer-events-none rounded-md bg-slate-950/75 px-2 py-0.5 text-[9px] font-medium text-slate-300 backdrop-blur-sm">
                          {t('references.menuLockedBadge')}
                        </span>
                      </div>

                      <iframe
                        key={`${current.url}-${iframeKey}`}
                        src={current.url}
                        title={t('references.iframeTitle', { name: current.name })}
                        sandbox="allow-scripts allow-same-origin"
                        loading="lazy"
                        onLoad={() => setIframeLoaded(true)}
                        className="h-full w-full border-0"
                      />
                    </div>

                    <div className="flex h-6 shrink-0 items-center justify-center bg-slate-950">
                      <div className="h-1 w-28 rounded-full bg-slate-700" />
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReload}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('references.reloadPreview')}
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
                  <Eye className="h-3.5 w-3.5" />
                  {t('references.scrollToExplore')}
                </span>
              </div>
            </Reveal>

            {/* Right Details */}
            <div className="space-y-6 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
                    <Smartphone className="h-3.5 w-3.5" />
                    {current.badge || t('references.defaultBadge')}
                  </div>

                  {hasMultiple && (
                    <span className="font-mono text-xs text-slate-400">
                      {index + 1} / {references.length}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <AnimatePresence mode="wait">
                    <motion.h2
                      key={current.id || current.name}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
                    >
                      {current.name}
                    </motion.h2>
                  </AnimatePresence>

                  {hasMultiple && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => goTo(index - 1)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:bg-slate-800 hover:text-cyan-300"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        {t('references.prevSite')}
                      </button>
                      <button
                        type="button"
                        onClick={() => goTo(index + 1)}
                        className="shimmer-btn relative inline-flex items-center gap-1 overflow-hidden rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400"
                      >
                        {t('references.nextSite')}
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {hasMultiple && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {references.map((ref, idx) => (
                      <button
                        key={ref.id || ref.url}
                        type="button"
                        onClick={() => goTo(idx)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          idx === index
                            ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {ref.name}
                      </button>
                    ))}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.p
                    key={`desc-${lang}-${current.id || current.name}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="mt-4 text-sm leading-relaxed text-slate-300"
                  >
                    {current.description}
                  </motion.p>
                </AnimatePresence>
              </div>

              <TiltSpotlightCard className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  {t('references.whatWasBuilt')}
                </h3>
                <AnimatePresence mode="wait">
                  <motion.ul
                    key={`hl-${lang}-${current.id || current.name}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.24 }}
                    className="mt-4 space-y-2.5 text-xs text-slate-300"
                  >
                    {highlights.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </motion.ul>
                </AnimatePresence>
              </TiltSpotlightCard>

              <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs text-amber-200">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong>{t('references.restrictedTitle')}</strong>{' '}
                  {t('references.restrictedDesc')}
                </span>
              </div>

              <MagneticWrap>
                <Link
                  to="/iletisim"
                  className="shimmer-btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-400"
                >
                  {t('references.cta')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </MagneticWrap>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
