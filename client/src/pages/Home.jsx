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
  Lock,
  CheckCircle2,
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
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const featured = products.filter((p) => p.is_featured);
  const showcase = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* HERO */}
        <section className="relative border-b border-slate-800/70 bg-grid-pattern">
          <div className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -right-24 top-20 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl animate-aurora-delayed" />

          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left Copy */}
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300"
                >
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                  BNDEVS • Yeni Nesil Yazılım Ekosistemi
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08 }}
                  className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl md:text-[54px] md:leading-[1.12]"
                >
                  Saha ve İş Süreçleriniz İçin{' '}
                  <span className="mt-1 block min-h-[2.3em] bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent sm:min-h-[1.25em]">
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
                      className="shimmer-btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:bg-cyan-400 sm:w-auto"
                    >
                      Tüm Ürünleri Keşfet
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticWrap>
                  <MagneticWrap className="w-full sm:w-auto">
                    <Link
                      to="/urunler/santiye-uygulamasi"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-cyan-500/50 hover:bg-slate-800 sm:w-auto"
                    >
                      Şantiye Uygulaması
                    </Link>
                  </MagneticWrap>
                </motion.div>
              </div>

              {/* Right Interactive 3D Terminal Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.18 }}
                className="lg:col-span-5"
              >
                <TiltSpotlightCard className="rounded-3xl border border-cyan-500/30 bg-slate-900/85 p-6 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-400">
                      <Terminal className="h-3.5 w-3.5" />
                      bndevs-runtime.sys
                    </span>
                  </div>

                  <div className="mt-4 min-h-[155px] space-y-2.5 font-mono text-xs">
                    {TELEMETRY_LINES.slice(0, visibleLines).map((line, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        className={
                          i === 0
                            ? 'text-cyan-300'
                            : 'flex items-start gap-2 text-slate-300'
                        }
                      >
                        {i > 0 && (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        <span>{line}</span>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-800 pt-4 text-center">
                    <div className="rounded-xl bg-slate-950/80 p-2.5">
                      <p className="font-mono text-sm font-bold text-cyan-400">
                        <AnimatedCounter target={99} suffix=".9%" />
                      </p>
                      <p className="text-[10px] text-slate-400">Çalışma Süresi</p>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 p-2.5">
                      <p className="font-mono text-sm font-bold text-emerald-400">SSL</p>
                      <p className="text-[10px] text-slate-400">Güvenli Bağlantı</p>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 p-2.5">
                      <p className="font-mono text-sm font-bold text-indigo-400">
                        <AnimatedCounter target={100} suffix="%" />
                      </p>
                      <p className="text-[10px] text-slate-400">Bulut Senkron</p>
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
                  desc: 'İndirme anında size özel gömülü lisans bloğu ve bulut tabanlı güvenli doğrulama.',
                },
                {
                  icon: Code2,
                  title: 'Genişleyen Ürün Ailesi',
                  desc: 'Sektörel ihtiyaçlara özel sürekli büyüyen BNDEVS yazılım ve araç kataloğu.',
                },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 0.1}>
                  <TiltSpotlightCard className="h-full rounded-2xl border border-slate-800/80 bg-slate-900/65 p-5 backdrop-blur-md">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                  </TiltSpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Infinite Tech Marquee */}
        <div className="overflow-hidden border-b border-slate-800/70 bg-slate-900/40 py-4 backdrop-blur-sm">
          <div className="animate-marquee flex items-center gap-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2.5 whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-slate-400"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* FEATURED PRODUCTS */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                Ürün Vitrini
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Öne Çıkan BNDEVS Yazılımları
              </h2>
            </div>
            <Link
              to="/urunler"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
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
                  className="h-72 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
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
            <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
              Henüz yayınlanmış ürün bulunmuyor. Admin panelinden yeni ürünler ekleyebilirsiniz.
            </div>
          ) : null}
        </section>

        {/* ABOUT & CONTACT NAVIGATION CARDS */}
        <section className="border-t border-slate-800/70 bg-slate-900/30 py-20">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <TiltSpotlightCard className="h-full rounded-3xl border border-slate-800 bg-slate-900/75 p-8">
                <div className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-cyan-300">
                  <Cpu className="h-3.5 w-3.5" />
                  Hakkımızda
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">BNDEVS Vizyonu & Mimarisi</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  BNDEVS&apos;in mühendislik yaklaşımını, akıllı
                  lisans teknolojisini ve ürün yol haritamızı yakından tanıyın.
                </p>
                <Link
                  to="/hakkimizda"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 transition hover:gap-3 hover:text-cyan-300"
                >
                  Hakkımızda Sayfasına Git <ArrowRight className="h-4 w-4" />
                </Link>
              </TiltSpotlightCard>
            </Reveal>

            <Reveal delay={0.1}>
              <TiltSpotlightCard className="h-full rounded-3xl border border-slate-800 bg-slate-900/75 p-8">
                <div className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-emerald-300">
                  <Mail className="h-3.5 w-3.5" />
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
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 transition hover:gap-3 hover:text-cyan-300"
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
