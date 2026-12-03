import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  ShieldCheck,
  Cloud,
  Zap,
  Play,
  Move,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Reveal, TiltSpotlightCard } from './MotionPrimitives.jsx';
import ScrambleText from './ScrambleText.jsx';

const DRAG_CARDS = [
  {
    id: 'speed',
    title: 'Yerel Hız Motoru',
    tag: 'Sürükle & Bırak',
    metric: '0.4 ms',
    icon: Zap,
    accent: 'from-amber-400 to-orange-500',
  },
  {
    id: 'shield',
    title: 'Akıllı Kalkan',
    tag: 'Esnek Fizik',
    metric: '100% Aktif',
    icon: ShieldCheck,
    accent: 'from-violet-400 to-fuchsia-500',
  },
  {
    id: 'cloud',
    title: 'Bulut Senkron',
    tag: 'Canlı Bağlantı',
    metric: '7/24 Online',
    icon: Cloud,
    accent: 'from-sky-400 to-cyan-400',
  },
];

const SIM_NODES = [
  { id: 0, label: 'Üyelik Doğrulama', icon: ShieldCheck },
  { id: 1, label: 'Paket Hazırlama', icon: Cpu },
  { id: 2, label: 'Bulut Aktivasyon', icon: Cloud },
  { id: 3, label: 'Kullanıma Hazır', icon: CheckCircle2 },
];

export default function InteractiveLab() {
  const dragBoundsRef = useRef(null);
  const [simStep, setSimStep] = useState(-1);
  const [running, setRunning] = useState(false);

  function runSimulation() {
    if (running) return;
    setRunning(true);
    setSimStep(0);
    setTimeout(() => setSimStep(1), 550);
    setTimeout(() => setSimStep(2), 1100);
    setTimeout(() => setSimStep(3), 1650);
    setTimeout(() => setRunning(false), 2300);
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">
            <Sparkles className="h-3.5 w-3.5" />
            <ScrambleText text="İNTERAKTİF LABORATUVAR" />
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Kartları Sürükleyin &{' '}
            <span className="animate-gradient-text">Canlı Akışı Test Edin</span>
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Move className="h-3.5 w-3.5 text-fuchsia-400" />
          Kartları tutup çekebilirsiniz (yay fiziğiyle geri döner)
        </span>
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Draggable Physics Playground */}
        <div
          ref={dragBoundsRef}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md lg:col-span-6"
        >
          <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-white">Fizik Kart Alanı</span>
            <span className="font-mono text-[11px] text-fuchsia-300">DRAG &amp; BOUNCE</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {DRAG_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.id}
                  drag
                  dragConstraints={dragBoundsRef}
                  dragElastic={0.45}
                  dragSnapToOrigin
                  whileHover={{ scale: 1.06, rotate: 1.5 }}
                  whileDrag={{ scale: 1.12, rotate: -4, zIndex: 30, cursor: 'grabbing' }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className="aurora-border-card cursor-grab select-none rounded-2xl p-4 shadow-xl"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent} text-slate-950 shadow-lg`}
                  >
                    <Icon className="h-4 w-4 stroke-[2.4]" />
                  </div>
                  <p className="mt-3 text-xs font-bold text-white">{card.title}</p>
                  <p className="mt-1 font-mono text-sm font-extrabold animate-gradient-text">
                    {card.metric}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">{card.tag}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Interactive Signal Pulse Simulator */}
        <TiltSpotlightCard className="rounded-3xl p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">Canlı Aktivasyon Simülatörü</h3>
              <p className="text-xs text-slate-400">
                Sistemin gerçek zamanlı akışını tek tıkla izleyin.
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={runSimulation}
              disabled={running}
              className="shimmer-btn theme-btn-primary relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-70"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {running ? 'Çalışıyor...' : 'Simülasyonu Başlat'}
            </motion.button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SIM_NODES.map((node, idx) => {
              const Icon = node.icon;
              const active = simStep >= idx;
              const current = simStep === idx;
              return (
                <motion.div
                  key={node.id}
                  animate={
                    current
                      ? { scale: [1, 1.1, 1.04], y: -4 }
                      : { scale: 1, y: 0 }
                  }
                  transition={{ duration: 0.35 }}
                  className={`relative rounded-2xl border p-3.5 text-center transition-all duration-300 ${
                    active
                      ? 'border-fuchsia-400/60 bg-fuchsia-500/15 shadow-[0_0_24px_rgba(232,121,249,0.28)]'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <div
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl transition ${
                      active
                        ? 'theme-btn-primary text-white'
                        : 'bg-white/[0.06] text-slate-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="mt-2.5 text-[11px] font-semibold text-white">{node.label}</p>
                  <span
                    className={`mt-1 block font-mono text-[10px] ${
                      active ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                  >
                    {active ? 'TAMAM' : 'BEKLİYOR'}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </TiltSpotlightCard>
      </div>
    </section>
  );
}
