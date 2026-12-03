import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FlipHorizontal2,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Rocket,
} from 'lucide-react';
import { Reveal } from './MotionPrimitives.jsx';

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

export default function CyberWidgets() {
  const [flipped, setFlipped] = useState({});

  function toggleFlip(id) {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="grid gap-5 sm:grid-cols-3">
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
