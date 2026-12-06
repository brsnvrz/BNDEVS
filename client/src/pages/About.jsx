import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  ShieldCheck,
  Zap,
  Layers,
  Terminal,
  Sparkles,
  Lock,
  Database,
  CheckCircle2,
  Rocket,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
  AnimatedCounter,
} from '../components/fx/MotionPrimitives.jsx';

const PILLAR_ICONS = {
  desktop: Cpu,
  license: Lock,
  cloud: Database,
  ecosystem: Layers,
};

const STAT_META = [
  { value: 7, suffix: '/24', icon: Lock },
  { value: 100, suffix: '%', icon: ShieldCheck },
  { value: 99, suffix: '.9%', icon: Zap },
  { value: 100, suffix: '%', icon: Terminal },
];

export default function About() {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('desktop');

  const pillars = t('about.pillars') || [];
  const timeline = t('about.timeline') || [];
  const statLabels = t('about.stats') || [];
  const currentPillar = pillars.find((p) => p.id === activeTab) || pillars[0];
  const CurrentIcon = PILLAR_ICONS[currentPillar?.id] || Cpu;

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative border-b border-slate-800/70 bg-grid-pattern py-20 md:py-28">
          <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-600/18 blur-3xl animate-aurora-delayed" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3.5 py-1.5 text-xs font-semibold text-fuchsia-200">
                <Sparkles className="h-3.5 w-3.5" />
                {t('about.badge')}
              </span>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-6 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {t('about.title1')}{' '}
                <span className="animate-gradient-text">{t('about.title2')}</span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                <strong>BNDEVS</strong> {t('about.desc')}
              </p>
            </Reveal>

            {/* Animated Metrics */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STAT_META.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <Reveal key={idx} delay={0.1 + idx * 0.08}>
                    <TiltSpotlightCard className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 backdrop-blur-md">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-400">
                          {statLabels[idx]}
                        </span>
                        <Icon className="h-4 w-4 text-cyan-400" />
                      </div>
                      <p className="mt-3 font-mono text-2xl font-extrabold text-white">
                        <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                      </p>
                    </TiltSpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Architecture Tabs */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              {t('about.techEyebrow')}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {t('about.techTitle')}
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Selector buttons */}
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              {pillars.map((item) => {
                const Icon = PILLAR_ICONS[item.id] || Cpu;
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-cyan-500/50 bg-slate-900/90 text-white'
                        : 'border-slate-800/70 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="about-pillar-glow"
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/15 to-blue-500/5"
                      />
                    )}
                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-cyan-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="relative z-10">
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-[11px] text-slate-400">{item.badge}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active detail panel */}
            {currentPillar && (
              <div className="lg:col-span-7">
                <TiltSpotlightCard className="h-full rounded-3xl border border-slate-800 bg-slate-900/80 p-8 backdrop-blur-md">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${lang}-${currentPillar.id}`}
                      initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                      transition={{ duration: 0.28 }}
                      className="flex h-full flex-col justify-between"
                    >
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                          <CurrentIcon className="h-3.5 w-3.5" />
                          {currentPillar.badge}
                        </span>
                        <h3 className="mt-4 text-2xl font-bold text-white">
                          {currentPillar.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300">
                          {currentPillar.desc}
                        </p>

                        <ul className="mt-6 space-y-3">
                          {currentPillar.bullets.map((b, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.08 }}
                              className="flex items-center gap-2.5 text-sm text-slate-200"
                            >
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                              <span>{b}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-8 border-t border-slate-800 pt-5">
                        <Link
                          to="/urunler"
                          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                        >
                          {t('about.inspectUsingArch')}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </TiltSpotlightCard>
              </div>
            )}
          </div>
        </section>

        {/* Timeline */}
        <section className="border-t border-slate-800/70 bg-slate-900/30 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                {t('about.journeyEyebrow')}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {t('about.journeyTitle')}
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {timeline.map((step, idx) => (
                <Reveal key={step.phase} delay={idx * 0.12}>
                  <TiltSpotlightCard className="h-full rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 font-mono text-sm font-extrabold text-slate-950">
                      {step.phase}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-white">{step.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.desc}</p>
                  </TiltSpotlightCard>
                </Reveal>
              ))}
            </div>

            {/* Bottom CTA */}
            <Reveal delay={0.15} className="mt-14">
              <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 p-8 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xl font-bold text-white">{t('about.ctaTitle')}</h3>
                  <p className="mt-1 text-sm text-slate-300">{t('about.ctaDesc')}</p>
                </div>
                <MagneticWrap>
                  <Link
                    to="/iletisim"
                    className="shimmer-btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-400"
                  >
                    <Rocket className="h-4 w-4" />
                    {t('about.ctaBtn')}
                  </Link>
                </MagneticWrap>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
