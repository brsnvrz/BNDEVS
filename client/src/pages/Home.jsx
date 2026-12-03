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
} from 'lucide-react';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
  TypewriterCycle,
  AnimatedCounter,
} from '../components/fx/MotionPrimitives.jsx';

const MARQUEE_ITEMS = [
  'Otomatik Akıllı Lisanslama',
  'Uçtan Uca Güvenli Doğrulama',
  'Bulut Senkronizasyon Altyapısı',
  'Hızlı Kurulum & Dağıtım',
  'Windows 10 & 11 Native',
  'Yüksek Performanslı Mimari',
  'Çok Ürünlü Ekosistem',
  'BNDEVS • Software Studio',
];

const TELEMETRY_LINES = [
  '> bndevs-platform --status',
  '[OK] Bulut bağlantı servisleri çevrimiçi',
  '[OK] Şantiye Uygulaması kurulum paketi hazır',
  '[OK] Otomatik lisanslama motoru aktif',
  '[OK] Gerçek zamanlı güvenlik koruması: AKTİF',
];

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
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  const featured = products.filter((p) => p.is_featured);
  const showcase = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* HERO */}
        <section className="relative border-b border-violet-500/15 bg-grid-pattern">
          <div className="pointer-events-none absolute -left-32 -top-24 h-[440px] w-[440px] rounded-full bg-violet-600/20 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -right-24 top-16 h-[420px] w-[420px] rounded-full bg-fuchsia-600/18 blur-3xl animate-aurora-delayed" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-500/12 blur-3xl animate-aurora" />

          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left Copy */}
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.45 }}
                  className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/35 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/15 to-sky-500/15 px-4 py-1.5 text-xs font-semibold text-fuchsia-200 shadow-[0_0_24px_rgba(192,132,252,0.2)]"
                >
                  <Sparkles className="h-3.5 w-3.5 animate-spin [animation-duration:6s] text-fuchsia-300" />
                  BNDEVS • Yeni Nesil Yazılım Ekosistemi
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08 }}
                  className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl md:text-[54px] md:leading-[1.12]"
                >
                  Saha ve İş Süreçleriniz İçin{' '}
                  <span className="mt-1 block min-h-[2.3em] animate-gradient-text sm:min-h-[1.25em]">
                    <TypewriterCycle
                      words={[
                        'Masaüstü Yazılımlar',
                        'Saha Çözümleri',
                        'Akıllı Lisans Sistemleri',
                        'Mühendislik Araçları',
                      ]}
                    />
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16 }}
                  className="mt-4 max-w-xl text-sm leading-relaxed text-violet-100/75 sm:mt-6 sm:text-lg"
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
                      className="shimmer-btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_rgba(192,132,252,0.35)] transition hover:brightness-110 sm:w-auto"
                    >
                      Tüm Ürünleri Keşfet
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticWrap>
                  <MagneticWrap className="w-full sm:w-auto">
                    <Link
                      to="/referanslar"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-violet-400/30 bg-violet-950/50 px-6 py-3.5 text-sm font-semibold text-violet-100 backdrop-blur-md transition hover:border-fuchsia-400/50 hover:bg-violet-900/60 sm:w-auto"
                    >
                      <Smartphone className="h-4 w-4 text-fuchsia-300" />
                      Canlı Referanslar
                    </Link>
                  </MagneticWrap>
                </motion.div>
              </div>

              {/* Right Interactive 3D Terminal Card + Orbiting Floating Glass Badges */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.18 }}
                className="relative lg:col-span-5"
              >
                {/* Floating Orbit Pill Top-Right */}
                <div className="animate-float-slow pointer-events-none absolute -right-2 -top-5 z-20 hidden rounded-full border border-fuchsia-400/40 bg-[#140e29]/90 px-3.5 py-1.5 text-[11px] font-semibold text-fuchsia-200 shadow-lg shadow-fuchsia-500/20 backdrop-blur-md sm:flex sm:items-center sm:gap-1.5">
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                  Sistem Çevrimiçi
                </div>

                {/* Floating Orbit Pill Bottom-Left */}
                <div className="animate-float-reverse pointer-events-none absolute -bottom-4 -left-3 z-20 hidden rounded-full border border-sky-400/40 bg-[#140e29]/90 px-3.5 py-1.5 text-[11px] font-semibold text-sky-200 shadow-lg shadow-sky-500/20 backdrop-blur-md sm:flex sm:items-center sm:gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
                  Otomatik Lisans
                </div>

                <TiltSpotlightCard className="rounded-3xl p-6 shadow-2xl shadow-violet-900/30">
                  <div className="flex items-center justify-between border-b border-violet-500/20 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fuchsia-300">
                      <Terminal className="h-3.5 w-3.5" />
                      bndevs-runtime.sys
                    </span>
                  </div>

                  <div className="mt-4 min-h-[155px] space-y-2.5 font-mono text-xs">
                    {TELEMETRY_LINES.slice(0, visibleLines).map((line, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        className={
                          i === 0
                            ? 'text-fuchsia-300'
                            : 'flex items-start gap-2 text-violet-100/90'
                        }
                      >
                        {i > 0 && (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        <span>{line}</span>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-violet-500/20 pt-4 text-center">
                    <div className="rounded-xl border border-violet-500/15 bg-[#0a0718]/80 p-2.5">
                      <p className="font-mono text-sm font-bold text-violet-300">
                        <AnimatedCounter target={99} suffix=".9%" />
                      </p>
                      <p className="text-[10px] text-violet-300/60">Çalışma Süresi</p>
                    </div>
                    <div className="rounded-xl border border-violet-500/15 bg-[#0a0718]/80 p-2.5">
                      <p className="font-mono text-sm font-bold text-fuchsia-300">SSL</p>
                      <p className="text-[10px] text-violet-300/60">Güvenli Bağlantı</p>
                    </div>
                    <div className="rounded-xl border border-violet-500/15 bg-[#0a0718]/80 p-2.5">
                      <p className="font-mono text-sm font-bold text-sky-300">
                        <AnimatedCounter target={100} suffix="%" />
                      </p>
                      <p className="text-[10px] text-violet-300/60">Bulut Senkron</p>
                    </div>
                  </div>
                </TiltSpotlightCard>
              </motion.div>
            </div>

            {/* Pillars */}
            <div className="mt-16 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Zap,
                  title: 'Yüksek Performans',
                  desc: 'İnternet kesintilerine dayanıklı, hızlı ve yerel donanım gücünü kullanan masaüstü mimari.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Akıllı Lisanslama',
                  desc: 'İndirme anında size özel otomatik lisans aktivasyonu ve bulut tabanlı güvenli doğrulama.',
                },
                {
                  icon: Code2,
                  title: 'Genişleyen Ürün Ailesi',
                  desc: 'Sektörel ihtiyaçlara özel sürekli büyüyen BNDEVS yazılım ve araç kataloğu.',
                },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 0.1}>
                  <TiltSpotlightCard className="h-full rounded-2xl p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/25 to-fuchsia-500/25 text-fuchsia-300 ring-1 ring-fuchsia-400/25">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-violet-200/70">{item.desc}</p>
                  </TiltSpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Infinite Tech Marquee */}
        <div className="overflow-hidden border-b border-violet-500/15 bg-violet-950/25 py-4 backdrop-blur-md">
          <div className="animate-marquee flex items-center gap-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2.5 whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-violet-200/70"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 shadow-[0_0_10px_rgba(232,121,249,0.9)]" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* FEATURED PRODUCTS */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-400">
                Ürün Vitrini
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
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
                  className="h-72 animate-pulse rounded-2xl border border-violet-500/15 bg-violet-950/30"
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
            <div className="mt-8 rounded-2xl border border-violet-500/15 bg-violet-950/20 p-10 text-center text-sm text-violet-200/70">
              Henüz yayınlanmış ürün bulunmuyor.
            </div>
          ) : null}
        </section>

        {/* ABOUT & CONTACT NAVIGATION CARDS */}
        <section className="border-t border-violet-500/15 bg-violet-950/15 py-20">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <TiltSpotlightCard className="h-full rounded-3xl p-8">
                <div className="inline-flex items-center gap-2 rounded-lg bg-violet-500/20 px-3 py-1 text-xs font-medium text-violet-200">
                  <Cpu className="h-3.5 w-3.5 text-fuchsia-400" />
                  Hakkımızda
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">BNDEVS Vizyonu & Mimarisi</h2>
                <p className="mt-3 text-sm leading-relaxed text-violet-200/75">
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
                <div className="inline-flex items-center gap-2 rounded-lg bg-fuchsia-500/20 px-3 py-1 text-xs font-medium text-fuchsia-200">
                  <Mail className="h-3.5 w-3.5 text-sky-400" />
                  İletişim & Destek
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">
                  Sınırsız Lisans veya Özel Destek
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-violet-200/75">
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
