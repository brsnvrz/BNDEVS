import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  Cpu,
  Mail,
  ShieldCheck,
  Sparkles,
  Zap,
  AlertTriangle,
  Terminal,
  CheckCircle2,
  Smartphone,
  UserPlus,
  Download,
  Rocket,
  Activity,
  Layers,
} from 'lucide-react';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import HoloOrbit from '../components/fx/HoloOrbit.jsx';
import ScrollParallaxRibbon from '../components/fx/ScrollParallaxRibbon.jsx';
import InteractiveLab from '../components/fx/InteractiveLab.jsx';
import CyberWidgets from '../components/fx/CyberWidgets.jsx';
import ScrambleText from '../components/fx/ScrambleText.jsx';
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
  TypewriterCycle,
  AnimatedCounter,
} from '../components/fx/MotionPrimitives.jsx';

const MARQUEE_TOP = [
  'Otomatik Akıllı Lisanslama',
  'Uçtan Uca Güvenli Doğrulama',
  'Bulut Senkronizasyon Altyapısı',
  'Hızlı Kurulum & Dağıtım',
  'Windows 10 & 11 Native',
  'Yüksek Performanslı Mimari',
  'Çok Ürünlü Ekosistem',
  'BNDEVS • Software Studio',
];

const MARQUEE_BOTTOM = [
  'Şantiye Uygulaması',
  'Almir Mobilya',
  'Hilal Alüminyum',
  'Modern Dijital Vitrinler',
  'Kurumsal Masaüstü Araçlar',
  'Gerçek Zamanlı Raporlama',
  'Sıfır Gecikme Deneyimi',
  '7/24 Aktif Altyapı',
];

const TELEMETRY_LINES = [
  '> bndevs-platform --status',
  '[OK] Bulut bağlantı servisleri çevrimiçi',
  '[OK] Şantiye Uygulaması kurulum paketi hazır',
  '[OK] Otomatik lisanslama motoru aktif',
  '[OK] Gerçek zamanlı güvenlik koruması: AKTİF',
];

const PIPELINE_STEPS = [
  {
    num: '01',
    icon: UserPlus,
    title: 'Hızlı Üyelik',
    desc: 'E-posta doğrulamasıyla saniyeler içinde BNDEVS hesabını oluştur.',
  },
  {
    num: '02',
    icon: Download,
    title: 'Akıllı İndirme',
    desc: 'Uygulamayı seç, aktivasyon bilgilerini belirle ve anında indir.',
  },
  {
    num: '03',
    icon: Rocket,
    title: 'Anında Kullanım',
    desc: 'Kurulum biter bitmez lisansın otomatik olarak devreye girsin.',
  },
];

const EQ_BARS = [0.6, 1, 0.45, 0.85, 0.7, 0.95, 0.5, 0.8, 0.65, 1, 0.55, 0.9];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    api
      .getProducts()
      .then((data) => setProducts(data.products || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleLines((n) => (n >= TELEMETRY_LINES.length ? 1 : n + 1));
    }, 1300);
    return () => clearInterval(interval);
  }, []);

  const featured = products.filter((p) => p.is_featured);
  const showcase = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* HERO SECTION */}
        <section className="relative border-b border-white/10 bg-grid-pattern">
          <div
            style={{ background: 'rgba(var(--a1), 0.22)' }}
            className="pointer-events-none absolute -left-32 -top-24 h-[460px] w-[460px] rounded-full blur-3xl animate-aurora"
          />
          <div
            style={{ background: 'rgba(var(--a2), 0.18)' }}
            className="pointer-events-none absolute -right-24 top-16 h-[440px] w-[440px] rounded-full blur-3xl animate-aurora-delayed"
          />
          <div
            style={{ background: 'rgba(var(--a3), 0.14)' }}
            className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full blur-3xl animate-aurora"
          />
          {/* 3D Perspective Moving Cyber Horizon Floor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden opacity-45 [mask-image:linear-gradient(to_top,black_15%,transparent_100%)]"
          >
            <div className="cyber-horizon-grid h-full w-full" />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left Copy */}
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.45 }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md"
                >
                  <Sparkles className="h-3.5 w-3.5 animate-spin [animation-duration:5s] text-amber-300" />
                  BNDEVS • Yeni Nesil Yazılım Ekosistemi
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08 }}
                  className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl md:text-[56px] md:leading-[1.1]"
                >
                  Saha ve İş Süreçleriniz İçin{' '}
                  <span className="mt-1 block min-h-[2.3em] animate-gradient-text sm:min-h-[1.25em]">
                    <TypewriterCycle
                      words={[
                        'Masaüstü Yazılımlar',
                        'Saha Çözümleri',
                        'Akıllı Lisans Sistemleri',
                        'Dijital Vitrinler',
                      ]}
                    />
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16 }}
                  className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:mt-6 sm:text-lg"
                >
                  BNDEVS, mühendislik ve kurumsal operasyonlar için yüksek performanslı, güvenli
                  lisans altyapısına sahip ve sahada test edilmiş yazılım ürünleri geliştirir.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.24 }}
                  className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
                >
                  <MagneticWrap className="w-full sm:w-auto">
                    <Link
                      to="/urunler"
                      className="shimmer-btn theme-btn-primary relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-7 py-3.5 text-sm font-bold text-white transition sm:w-auto"
                    >
                      Tüm Ürünleri Keşfet
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticWrap>
                  <MagneticWrap className="w-full sm:w-auto">
                    <Link
                      to="/referanslar"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/10 sm:w-auto"
                    >
                      <Smartphone className="h-4 w-4 text-fuchsia-300" />
                      Canlı Referanslar
                    </Link>
                  </MagneticWrap>
                </motion.div>

                {/* Live Mini Metrics Strip */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.34, duration: 0.5 }}
                  className="mt-9 grid max-w-md grid-cols-3 gap-3 border-t border-white/10 pt-6"
                >
                  <div>
                    <p className="font-mono text-xl font-extrabold text-white">
                      <AnimatedCounter target={99} suffix=".9%" />
                    </p>
                    <p className="text-[11px] text-slate-400">Aktif Uptime</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-extrabold text-white">
                      <AnimatedCounter target={100} suffix="%" />
                    </p>
                    <p className="text-[11px] text-slate-400">Güvenli Altyapı</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-extrabold text-white">
                      <AnimatedCounter target={7} suffix="/24" />
                    </p>
                    <p className="text-[11px] text-slate-400">Bulut Doğrulama</p>
                  </div>
                </motion.div>
              </div>

              {/* Right Interactive 3D Terminal Card + Orbiting Floating Glass Badges */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 28 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18 }}
                className="relative lg:col-span-5"
              >
                <div className="animate-float-slow pointer-events-none absolute -right-2 -top-5 z-20 hidden rounded-full border border-white/20 bg-[#100b22]/90 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-300 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-1.5">
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                  Sistem Çevrimiçi
                </div>

                <div className="animate-float-reverse pointer-events-none absolute -bottom-4 -left-3 z-20 hidden rounded-full border border-white/20 bg-[#100b22]/90 px-3.5 py-1.5 text-[11px] font-semibold text-amber-200 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
                  Otomatik Aktivasyon
                </div>

                <TiltSpotlightCard className="rounded-3xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
                      <Terminal className="h-3.5 w-3.5 text-fuchsia-400" />
                      bndevs-runtime.sys
                    </span>
                  </div>

                  <div className="mt-4 min-h-[155px] space-y-2.5 font-mono text-xs">
                    {TELEMETRY_LINES.slice(0, visibleLines).map((line, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        className={
                          i === 0
                            ? 'text-fuchsia-300'
                            : 'flex items-start gap-2 text-slate-200'
                        }
                      >
                        {i > 0 && (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        <span>{line}</span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Live Animated Equalizer */}
                  <div className="mt-5 flex items-end justify-between gap-1.5 rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
                      <Activity className="h-3.5 w-3.5 text-emerald-400" />
                      Canlı Performans
                    </div>
                    <div className="flex h-7 items-end gap-1">
                      {EQ_BARS.map((h, idx) => (
                        <span
                          key={idx}
                          style={{
                            height: `${Math.round(h * 26)}px`,
                            animationDelay: `${idx * 0.11}s`,
                            background: `linear-gradient(to top, rgb(var(--a1)), rgb(var(--a2)))`,
                          }}
                          className="animate-eq w-1 rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                </TiltSpotlightCard>
              </motion.div>
            </div>
          </div>
        </section>

        {/* DUAL COUNTER-SCROLLING MARQUEE RIBBONS */}
        <div className="space-y-2.5 overflow-hidden border-b border-white/10 bg-white/[0.02] py-4 backdrop-blur-md">
          <div className="animate-marquee flex items-center gap-8">
            {[...MARQUEE_TOP, ...MARQUEE_TOP].map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2.5 whitespace-nowrap text-xs font-bold uppercase tracking-widest text-slate-300"
              >
                <span
                  style={{
                    background: 'rgb(var(--a2))',
                    boxShadow: '0 0 10px rgba(var(--a2), 0.9)',
                  }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                {item}
              </span>
            ))}
          </div>
          <div className="animate-marquee-reverse flex items-center gap-8">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-widest text-slate-400"
              >
                <span
                  style={{
                    background: 'rgb(var(--a3))',
                    boxShadow: '0 0 10px rgba(var(--a3), 0.9)',
                  }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* RICH ASYMMETRIC BENTO GRID: WHY BNDEVS */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-400">
              <ScrambleText text="BNDEVS EKOSİSTEMİ" />
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Hız, Güvenlik ve Estetik{' '}
              <span className="animate-gradient-text">Tek Çatı Altında</span>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Tall Holographic Bento Card */}
            <Reveal className="lg:col-span-5">
              <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-7">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-slate-200">
                    <Layers className="h-3.5 w-3.5 text-fuchsia-400" />
                    Çekirdek Mimari
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-white">
                    Sıfır Gecikmeli Masaüstü Gücü
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    Donanım kaynaklarını verimli kullanan, internetsiz ortamda dahi yüksek hızda
                    çalışan modern uygulama çekirdeği.
                  </p>
                </div>

                <div className="my-6">
                  <HoloOrbit />
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-300">
                  <span>Windows 10 / 11 Native</span>
                  <span className="font-mono text-emerald-400">60 FPS UI</span>
                </div>
              </TiltSpotlightCard>
            </Reveal>

            {/* Right Column: Top Process Pipeline + Bottom 2 Bento Cards */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              {/* 3-Step Animated Process Pipeline */}
              <Reveal delay={0.1}>
                <TiltSpotlightCard className="rounded-3xl p-7">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">3 Adımda Hemen Başla</h3>
                    <span className="text-[11px] font-semibold text-fuchsia-300">
                      Otomatik Kurulum
                    </span>
                  </div>

                  <div className="relative mt-6 grid gap-4 sm:grid-cols-3">
                    {/* Connecting energy beam on desktop */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-8 right-8 top-6 hidden h-[2px] overflow-hidden bg-white/10 sm:block"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(90deg, transparent, rgb(var(--a1)), rgb(var(--a2)), transparent)',
                        }}
                        className="animate-beam h-full w-1/2"
                      />
                    </div>

                    {PIPELINE_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      return (
                        <motion.div
                          key={step.num}
                          whileHover={{ y: -5, scale: 1.02 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                          className="relative z-10 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div
                              style={{
                                background:
                                  'linear-gradient(135deg, rgba(var(--a1),0.3), rgba(var(--a2),0.3))',
                              }}
                              className="flex h-10 w-10 items-center justify-center rounded-xl text-white ring-1 ring-white/15"
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <span className="font-mono text-xs font-bold text-slate-500">
                              {step.num}
                            </span>
                          </div>
                          <h4 className="mt-3 text-sm font-bold text-white">{step.title}</h4>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                            {step.desc}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </TiltSpotlightCard>
              </Reveal>

              {/* Bottom 2 Bento Cards */}
              <div className="grid flex-1 gap-5 sm:grid-cols-2">
                <Reveal delay={0.16} className="h-full">
                  <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-6">
                    <div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30">
                        <Zap className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-white">Akıllı Lisanslama</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        Manuel karmaşa olmadan indirme anında kişiye özel lisans aktivasyonu ve
                        bulut doğrulama.
                      </p>
                    </div>
                    <p className="mt-4 font-mono text-[11px] text-amber-300/90">
                      Anlık Senkronizasyon • Aktif
                    </p>
                  </TiltSpotlightCard>
                </Reveal>

                <Reveal delay={0.22} className="h-full">
                  <TiltSpotlightCard className="flex h-full flex-col justify-between rounded-3xl p-6">
                    <div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
                        <Code2 className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-white">Canlı Mobil Vitrinler</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        Geliştirdiğimiz web referanslarını interaktif telefon ekranında canlı
                        olarak test edin.
                      </p>
                    </div>
                    <Link
                      to="/referanslar"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-white"
                    >
                      Referansları Gör <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </TiltSpotlightCard>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* SCROLL-LINKED KINETIC PARALLAX RIBBON */}
        <ScrollParallaxRibbon />

        {/* INTERACTIVE DRAGGABLE PHYSICS LAB & SIGNAL SIMULATOR */}
        <InteractiveLab />

        {/* HOLOGRAPHIC WIDGETS: RADAR, SPECTRUM, DNA HELIX, 3D FLIP DECK & BOOSTERS */}
        <CyberWidgets />

        {/* FEATURED PRODUCTS */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-400">
                Ürün Vitrini
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Öne Çıkan BNDEVS Yazılımları
              </h2>
            </div>
            <Link
              to="/urunler"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-fuchsia-300 hover:text-white"
            >
              Tüm kataloğu gör <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          {error && (
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="font-semibold">Ürünler yüklenemedi</p>
                <p className="mt-1 text-xs text-amber-200/80">{error}</p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"
                />
              ))}
            </div>
          ) : showcase.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {showcase.map((product, idx) => (
                <Reveal key={product.id} delay={idx * 0.1}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          ) : !error ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-slate-400">
              Henüz yayınlanmış ürün bulunmuyor.
            </div>
          ) : null}
        </section>

        {/* ABOUT & CONTACT NAVIGATION BENTO */}
        <section className="border-t border-white/10 bg-white/[0.02] py-20">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <TiltSpotlightCard className="h-full rounded-3xl p-8">
                <div className="inline-flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1 text-xs font-medium text-slate-200">
                  <Cpu className="h-3.5 w-3.5 text-fuchsia-400" />
                  Hakkımızda
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">BNDEVS Vizyonu & Mimarisi</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  BNDEVS&apos;in mühendislik yaklaşımını, akıllı lisans teknolojisini ve ürün yol
                  haritamızı yakından tanıyın.
                </p>
                <Link
                  to="/hakkimizda"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-fuchsia-300 transition hover:gap-3 hover:text-white"
                >
                  Hakkımızda Sayfasına Git <ArrowRight className="h-4 w-4" />
                </Link>
              </TiltSpotlightCard>
            </Reveal>

            <Reveal delay={0.1}>
              <TiltSpotlightCard className="h-full rounded-3xl p-8">
                <div className="inline-flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1 text-xs font-medium text-slate-200">
                  <Mail className="h-3.5 w-3.5 text-sky-400" />
                  İletişim & Destek
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">
                  Sınırsız Lisans veya Özel Destek
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  Kurumsal çoklu lisanslama, teknik destek veya özel yazılım projeleriniz için
                  iletişim sayfamızdan doğrudan mesaj gönderebilirsiniz.
                </p>
                <Link
                  to="/iletisim"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-fuchsia-300 transition hover:gap-3 hover:text-white"
                >
                  İletişim Sayfasına Git <ArrowRight className="h-4 w-4" />
                </Link>
              </TiltSpotlightCard>
            </Reveal>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
