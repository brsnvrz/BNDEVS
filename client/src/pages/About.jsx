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
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
  AnimatedCounter,
} from '../components/fx/MotionPrimitives.jsx';

const PILLARS = [
  {
    id: 'desktop',
    title: 'Yerel Masaüstü Gücü',
    icon: Cpu,
    badge: 'Native Performans',
    desc: 'Tarayıcı kısıtlamalarına takılmayan, düşük gecikmeli ve büyük şantiye/işletme verilerini anında işleyen yerel masaüstü mimarisi.',
    bullets: [
      'İnternet dalgalanmalarında kesintisiz çalışma',
      'Hızlı PDF & Excel rapor üretimi',
      'Windows 10 / 11 (64-bit) tam optimizasyon',
    ],
  },
  {
    id: 'license',
    title: 'Akıllı Otomatik Lisanslama',
    icon: Lock,
    badge: 'Otomatik Aktivasyon',
    desc: 'İndirme anında her kullanıcıya özel benzersiz lisans üretilir ve kurulum dosyanız size özel olarak hazırlanarak tek adımda aktif edilir.',
    bullets: [
      'Kurulum sonrası zahmetsiz ve hızlı aktivasyon',
      'Uçtan uca güvenli hesap doğrulama',
      'Kişiye ve kuruma özel lisans yönetimi',
    ],
  },
  {
    id: 'cloud',
    title: 'Bulut Tabanlı Lisans Yönetimi',
    icon: Database,
    badge: 'Anlık Senkronizasyon',
    desc: 'Tüm lisanslar güvenli bulut altyapısı ile anlık senkronize olur. Plan yükseltme ve kurumsal erişim yönetimi tek merkezden sağlanır.',
    bullets: [
      'Deneme sürümünden Sınırsız pakete anında geçiş',
      'Merkezi ve güvenilir lisans kontrolü',
      'Kesintisiz güncelleme ve destek takibi',
    ],
  },
  {
    id: 'ecosystem',
    title: 'Çok Ürünlü Ekosistem',
    icon: Layers,
    badge: 'Modüler Altyapı',
    desc: 'BNDEVS tek bir uygulama değil; Şantiye Uygulaması ile başlayan ve farklı sektörlere uzanan büyüyen bir yazılım ailesidir.',
    bullets: [
      'Tek BNDEVS üyeliği ile tüm ürünlere erişim',
      'Standartlaştırılmış tasarım ve kurulum deneyimi',
      'Sürekli güncellenen yol haritası',
    ],
  },
];

const TIMELINE = [
  {
    phase: '01',
    title: 'Sahadan Doğan İhtiyaç',
    desc: 'İnşaat ve mühendislik operasyonlarındaki karmaşık Excel tablolarını ve dağınık raporlamayı tek bir hızlı masaüstü yazılımda toplama hedefiyle yola çıkıldı.',
  },
  {
    phase: '02',
    title: 'BNDEVS Mühendislik Standartları',
    desc: 'BNDEVS bünyesinde; akıllı lisanslama, bulut doğrulama ve modern kullanıcı deneyimini birleştiren çekirdek altyapı oluşturuldu.',
  },
  {
    phase: '03',
    title: 'Şantiye Uygulaması & Çok Ürünlü Platform',
    desc: 'İlk amiral gemisi ürün Şantiye Uygulaması yayına alındı ve yeni yazılımların hızla eklenebileceği çok ürünlü BNDEVS ekosistemi devreye girdi.',
  },
];

export default function About() {
  const [activeTab, setActiveTab] = useState('desktop');
  const currentPillar = PILLARS.find((p) => p.id === activeTab) || PILLARS[0];

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative border-b border-slate-800/70 bg-grid-pattern py-20 md:py-28">
          <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl animate-aurora-delayed" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                Hakkımızda • BNDEVS
              </span>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Gerçek Problemler İçin{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                  Yüksek Kaliteli Yazılımlar
                </span>
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                <strong>BNDEVS</strong>, modern ve bağımsız bir yazılım ve
                mühendislik stüdyosudur. Karmaşık iş akışlarını sadeleştiren, güvenilir ve hızlı
                masaüstü uygulamaları üretiyoruz.
              </p>
            </Reveal>

            {/* Animated Metrics */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Aktif Destek', value: 7, suffix: '/24', icon: Lock },
                { label: 'Güvenli Bağlantı', value: 100, suffix: '%', icon: ShieldCheck },
                { label: 'Bulut Senkronizasyon', value: 99, suffix: '.9%', icon: Zap },
                { label: 'Yerli Mühendislik', value: 100, suffix: '%', icon: Terminal },
              ].map((stat, idx) => (
                <Reveal key={stat.label} delay={0.1 + idx * 0.08}>
                  <TiltSpotlightCard className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                      <stat.icon className="h-4 w-4 text-cyan-400" />
                    </div>
                    <p className="mt-3 font-mono text-2xl font-extrabold text-white">
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                    </p>
                  </TiltSpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Architecture Tabs */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Teknik Altyapı
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              BNDEVS Yazılımları Nasıl Çalışır?
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Selector buttons */}
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              {PILLARS.map((item) => {
                const Icon = item.icon;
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
            <div className="lg:col-span-7">
              <TiltSpotlightCard className="h-full rounded-3xl border border-slate-800 bg-slate-900/80 p-8 backdrop-blur-md">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPillar.id}
                    initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.28 }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                        <currentPillar.icon className="h-3.5 w-3.5" />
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
                            key={b}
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
                        Bu altyapıyı kullanan ürünleri incele
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </TiltSpotlightCard>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="border-t border-slate-800/70 bg-slate-900/30 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Yolculuğumuz
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Fikirden Ürüne BNDEVS
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TIMELINE.map((step, idx) => (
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
                  <h3 className="text-xl font-bold text-white">
                    Projeleriniz için birlikte çalışalım
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Kurumsal lisanslama veya özel yazılım talepleriniz için doğrudan ulaşın.
                  </p>
                </div>
                <MagneticWrap>
                  <Link
                    to="/iletisim"
                    className="shimmer-btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-400"
                  >
                    <Rocket className="h-4 w-4" />
                    İletişime Geç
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
