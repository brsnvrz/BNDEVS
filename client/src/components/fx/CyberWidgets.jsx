import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Radar,
  AudioLines,
  Dna,
  FlipHorizontal2,
  Sliders,
  Zap,
  Binary,
  Sparkles,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Rocket,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Reveal, TiltSpotlightCard } from './MotionPrimitives.jsx';
import ScrambleText from './ScrambleText.jsx';

const FLIP_CARDS = [
  {
    id: 'f1',
    frontTitle: 'Ultra Hızlı Çekirdek',
    frontSub: 'Tıkla & Çevir',
    backTitle: 'Native Performans',
    backDesc: 'Büyük projeleri milisaniyeler içinde işleyen optimize edilmiş masaüstü mimarisi.',
    icon: Cpu,
  },
  {
    id: 'f2',
    frontTitle: 'Akıllı Koruma',
    frontSub: 'Tıkla & Çevir',
    backTitle: 'Bulut Doğrulama',
    backDesc: 'Anlık senkronize olan modern güvenlik ve otomatik lisanslama altyapısı.',
    icon: ShieldCheck,
  },
  {
    id: 'f3',
    frontTitle: 'Anında Kurulum',
    frontSub: 'Tıkla & Çevir',
    backTitle: 'Tek Tıkla Başlat',
    backDesc: 'Karmaşık ayarlar olmadan kurulum bittiği anda kullanıma hazır deneyim.',
    icon: Rocket,
  },
];

const DNA_DOTS = Array.from({ length: 12 }, (_, i) => i);
const SPECTRUM_BARS = Array.from({ length: 16 }, (_, i) => i);

export default function CyberWidgets() {
  const { warpMode, toggleWarp, matrixMode, toggleMatrix, cycleTheme, themeInfo } = useTheme();
  const [flipped, setFlipped] = useState({});
  const [hoverBar, setHoverBar] = useState(8);
  const [radarActive, setRadarActive] = useState(true);
  const [dnaSpeed, setDnaSpeed] = useState(1);

  function toggleFlip(id) {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">
            <Sparkles className="h-3.5 w-3.5" />
            <ScrambleText text="CANLI DİNAMİK KONTROL MERKEZİ" />
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Holografik Modüller &{' '}
            <span className="animate-gradient-text">Etkileşimli Efektler</span>
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Kartlara tıklayıp 3D çevirin, spektrumu fareyle tarayın veya canlı modları açıp kapatın.
        </p>
      </Reveal>

      {/* Row 1: Radar Scanner + Interactive Spectrum Wave + DNA Helix + Booster Switches */}
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {/* Widget 1: Animated Radar Sweep Scanner */}
        <Reveal>
          <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <Radar className="h-4 w-4 text-fuchsia-400" />
                Radar Tarama
              </span>
              <span className="font-mono text-[10px] text-emerald-400">
                {radarActive ? 'AKTİF' : 'DURDU'}
              </span>
            </div>

            <div className="relative mx-auto my-5 flex h-32 w-32 items-center justify-center rounded-full border border-white/15 bg-black/40">
              <div className="absolute inset-4 rounded-full border border-white/10" />
              <div className="absolute inset-9 rounded-full border border-white/10" />
              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/10" />
              <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/10" />

              {radarActive && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(var(--a2), 0.55) 0deg 65deg, transparent 70deg 360deg)',
                  }}
                  className="absolute inset-0 rounded-full"
                />
              )}

              {/* Pulsing target blips */}
              <motion.span
                animate={{ scale: [0.6, 1.4, 0.6], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                style={{ background: 'rgb(var(--a3))' }}
                className="absolute left-7 top-8 h-2 w-2 rounded-full shadow-[0_0_10px_rgba(var(--a3),1)]"
              />
              <motion.span
                animate={{ scale: [0.6, 1.5, 0.6], opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 2.2, delay: 0.7, repeat: Infinity }}
                style={{ background: 'rgb(var(--a4))' }}
                className="absolute bottom-7 right-8 h-2 w-2 rounded-full shadow-[0_0_10px_rgba(var(--a4),1)]"
              />
              <span className="h-2 w-2 rounded-full bg-white" />
            </div>

            <button
              type="button"
              onClick={() => setRadarActive((v) => !v)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
            >
              {radarActive ? 'Taramayı Duraklat' : 'Taramayı Başlat'}
            </button>
          </TiltSpotlightCard>
        </Reveal>

        {/* Widget 2: Mouse-Reactive 16-Bar Fluid Spectrum Wave */}
        <Reveal delay={0.07}>
          <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <AudioLines className="h-4 w-4 text-sky-400" />
                Dinamik Spektrum
              </span>
              <span className="font-mono text-[10px] text-sky-300">HOVER FX</span>
            </div>

            <div className="my-5 flex h-32 items-end justify-between gap-1 rounded-2xl border border-white/10 bg-black/35 p-3">
              {SPECTRUM_BARS.map((i) => {
                const dist = Math.abs(i - hoverBar);
                const heightPct = Math.max(18, 100 - dist * 16);
                return (
                  <motion.div
                    key={i}
                    onMouseEnter={() => setHoverBar(i)}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    style={{
                      background: `linear-gradient(to top, rgb(var(--a1)), rgb(var(--a2)), rgb(var(--a3)))`,
                    }}
                    className="w-full cursor-pointer rounded-full opacity-90"
                  />
                );
              })}
            </div>

            <p className="text-center text-[11px] text-slate-400">
              Çubukların üzerinde fareyi gezdirin
            </p>
          </TiltSpotlightCard>
        </Reveal>

        {/* Widget 3: Animated Double-Helix DNA Energy Strand */}
        <Reveal delay={0.14}>
          <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <Dna className="h-4 w-4 text-amber-300" />
                Enerji Sarmalı
              </span>
              <span className="font-mono text-[10px] text-amber-300">{dnaSpeed}x HIZ</span>
            </div>

            <div className="relative my-5 flex h-32 items-center justify-between px-1">
              {DNA_DOTS.map((i) => (
                <div key={i} className="relative flex h-full flex-col items-center justify-center">
                  <motion.span
                    animate={{ y: [-34, 34, -34], scale: [0.75, 1.25, 0.75] }}
                    transition={{
                      duration: 2.2 / dnaSpeed,
                      delay: i * 0.14,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      background: 'rgb(var(--a1))',
                      boxShadow: '0 0 10px rgba(var(--a1), 0.9)',
                    }}
                    className="h-2.5 w-2.5 rounded-full"
                  />
                  <motion.span
                    animate={{ y: [34, -34, 34], scale: [1.25, 0.75, 1.25] }}
                    transition={{
                      duration: 2.2 / dnaSpeed,
                      delay: i * 0.14,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      background: 'rgb(var(--a2))',
                      boxShadow: '0 0 10px rgba(var(--a2), 0.9)',
                    }}
                    className="absolute h-2.5 w-2.5 rounded-full"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDnaSpeed((s) => (s === 1 ? 2.4 : 1))}
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10"
            >
              {dnaSpeed === 1 ? 'Turbo Hıza Geç (2.4x)' : 'Normal Hıza Dön'}
            </button>
          </TiltSpotlightCard>
        </Reveal>

        {/* Widget 4: Interactive Cyber Booster Switches */}
        <Reveal delay={0.2}>
          <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <Sliders className="h-4 w-4 text-emerald-400" />
                Efekt Anahtarları
              </span>
              <span className="font-mono text-[10px] text-slate-400">CANLI</span>
            </div>

            <div className="my-4 space-y-2.5">
              <button
                type="button"
                onClick={toggleWarp}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  warpMode
                    ? 'border-fuchsia-400/60 bg-fuchsia-500/20 text-white'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-amber-300" /> Hiper Hız
                </span>
                <span className="font-mono text-[10px]">{warpMode ? 'AÇIK' : 'KAPALI'}</span>
              </button>

              <button
                type="button"
                onClick={toggleMatrix}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  matrixMode
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-white'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Binary className="h-3.5 w-3.5 text-emerald-300" /> Matrix Yağmuru
                </span>
                <span className="font-mono text-[10px]">{matrixMode ? 'AÇIK' : 'KAPALI'}</span>
              </button>

              <button
                type="button"
                onClick={cycleTheme}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <span className="inline-flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${themeInfo.dot}`} />
                  Tema Değiştir
                </span>
                <span className="font-mono text-[10px] text-fuchsia-300">{themeInfo.name}</span>
              </button>
            </div>

            <p className="text-center text-[10px] text-slate-400">
              Anında tüm siteye etki eder
            </p>
          </TiltSpotlightCard>
        </Reveal>
      </div>

      {/* Row 2: 3D Flip-Card Interactive Deck */}
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {FLIP_CARDS.map((card, idx) => {
          const Icon = card.icon;
          const isFlipped = Boolean(flipped[card.id]);
          return (
            <Reveal key={card.id} delay={idx * 0.08}>
              <div
                onClick={() => toggleFlip(card.id)}
                style={{ perspective: 1000 }}
                className="h-44 cursor-pointer select-none"
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-full w-full"
                >
                  {/* Front */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="aurora-border-card absolute inset-0 flex flex-col justify-between rounded-3xl p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-fuchsia-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                        <FlipHorizontal2 className="h-3 w-3" /> {card.frontSub}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{card.frontTitle}</h3>
                      <p className="mt-1 text-xs text-slate-400">Detayı görmek için karta tıklayın</p>
                    </div>
                  </div>

                  {/* Back */}
                  <div
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                    className="theme-btn-primary absolute inset-0 flex flex-col justify-between rounded-3xl p-6 text-white"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                        <CheckCircle2 className="h-4 w-4" /> BNDEVS Standardı
                      </span>
                      <FlipHorizontal2 className="h-4 w-4 opacity-80" />
                    </div>
                    <div>
                      <h4 className="text-lg font-extrabold">{card.backTitle}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/90">{card.backDesc}</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
