import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ArrowUpRight } from 'lucide-react';
import { api } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { localizeProduct } from '../i18n/localize.js';
import SelfBuildIntro from '../components/selfbuild/SelfBuildIntro.jsx';
import MultiplayerCursors from '../components/selfbuild/MultiplayerCursors.jsx';
import { WireframeBlock, TypedText } from '../components/selfbuild/WireframeBlock.jsx';
import CursorSwarmFinale from '../components/selfbuild/CursorSwarmFinale.jsx';

const BENCH_ITEMS = [
  { name: 'Şantiye Uygulaması v2', status: 'Aktif Sürüm', pct: 92, color: '#facc15' },
  { name: '512B Gömülü Lisans Motoru', status: 'Üretimde', pct: 100, color: '#22c55e' },
  { name: 'Çok Ürünlü BNDEVS Platformu', status: 'Geliştiriliyor', pct: 88, color: '#3b82f6' },
  { name: 'Canlı Mobil Katalog Vitrinleri', status: 'Yayında', pct: 95, color: '#facc15' },
];

const STACK_ROWS = [
  {
    category: 'Yazılım',
    items: ['REACT', 'NODE.JS', 'EXPRESS', 'POSTGRESQL', 'NEON DB', 'TAILWIND CSS', 'INNO SETUP', 'WINDOWS 64-BIT'],
  },
  {
    category: 'Altyapı',
    items: ['512B LİSANS', 'SHA-256', 'JWT AUTH', 'STREAM .EXE', 'BULUT SENKRON'],
  },
  {
    category: 'Web & UI',
    items: ['VITE', 'FRAMER MOTION', 'MOBİL KATALOG', 'REST API', 'VERCEL'],
  },
];

/* Minimalist yellow-and-white vector illustrations matching the video's card style */
function CardArtwork({ variant = 'desktop' }) {
  if (variant === 'mobile') {
    return (
      <svg viewBox="0 0 120 76" className="h-20 w-auto" fill="none">
        <rect x="38" y="8" width="44" height="60" rx="6" stroke="#ffffff" strokeWidth="1.6" />
        <rect x="45" y="16" width="30" height="22" rx="2" fill="#facc15" />
        <line x1="45" y1="45" x2="75" y2="45" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="45" y1="52" x2="64" y2="52" stroke="#71717a" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="60" cy="61" r="2" fill="#facc15" />
      </svg>
    );
  }
  if (variant === 'architecture') {
    return (
      <svg viewBox="0 0 120 76" className="h-20 w-auto" fill="none">
        <path d="M18 62 A42 42 0 0 1 102 62" stroke="#ffffff" strokeWidth="1.5" />
        <path d="M32 62 A28 28 0 0 1 88 62" stroke="#52525b" strokeWidth="1.2" />
        <path d="M46 62 A14 14 0 0 1 74 62" stroke="#52525b" strokeWidth="1.2" />
        <line x1="18" y1="62" x2="102" y2="62" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="60" y1="62" x2="84" y2="28" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
        <circle cx="84" cy="28" r="3" fill="#facc15" />
        <circle cx="48" cy="40" r="2.2" fill="#facc15" />
        <circle cx="60" cy="62" r="2.5" fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 76" className="h-20 w-auto" fill="none">
      <rect x="22" y="10" width="76" height="48" rx="6" stroke="#ffffff" strokeWidth="1.6" />
      <rect x="36" y="22" width="16" height="22" rx="3" fill="#facc15" />
      <rect x="68" y="22" width="16" height="22" rx="3" fill="#facc15" />
      <line x1="46" y1="66" x2="74" y2="66" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="60" y1="58" x2="60" y2="66" stroke="#ffffff" strokeWidth="1.6" />
    </svg>
  );
}

export default function Home() {
  const { lang } = useLanguage();
  const [products, setProducts] = useState([]);
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !sessionStorage.getItem('bndevs_intro_seen');
  });
  const [buildKey, setBuildKey] = useState(0);
  const [cursorsActive, setCursorsActive] = useState(false);

  useEffect(() => {
    api
      .getProducts()
      .then((data) => setProducts(data.products || []))
      .catch(() => {});
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem('bndevs_intro_seen', '1');
    } catch {
      // ignore
    }
    setCursorsActive(true);
  }, []);

  useEffect(() => {
    if (!showIntro) {
      setCursorsActive(true);
    }
  }, [showIntro]);

  const replayBuild = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCursorsActive(false);
    setShowIntro(true);
    setBuildKey((k) => k + 1);
  }, []);

  // Press 'R' anywhere (when not typing in an input) to replay the self-building animation
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'r' || e.key === 'R') {
        replayBuild();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [replayBuild]);

  // Build the 3-column showcase cards combining live API products + BNDEVS flagship references
  const showcaseCards = useMemo(() => {
    const dynamicItems = products.slice(0, 3).map((raw) => {
      const p = localizeProduct(raw, lang);
      return {
        id: `prod-${p.id}`,
        badge: p.category || 'Masaüstü',
        title: p.name,
        desc: p.tagline || p.description,
        tags: [p.platform || 'Windows 64-bit', '512B Lisans', `v${p.version || '1.0'}`],
        to: `/urunler/${p.slug}`,
        artwork: 'desktop',
      };
    });

    const fallbacks = [
      {
        id: 'fallback-santiye',
        badge: 'Masaüstü',
        title: 'ŞANTİYE UYGULAMASI',
        desc: 'Günlük saha raporları, hakediş takibi, puantaj ve otomatik 512B lisanslı Windows masaüstü platformu.',
        tags: ['Windows 64-bit', '512B Lisans', 'PDF / Excel'],
        to: '/urunler/santiye-uygulamasi',
        artwork: 'desktop',
      },
      {
        id: 'ref-almir',
        badge: 'Web Vitrin',
        title: 'ALMIR MOBİLYA',
        desc: 'Mobil öncelikli modern mobilya ürün kataloğu ve yüksek hızlı dijital vitrin deneyimi.',
        tags: ['React', 'Mobil Katalog', 'Vercel'],
        to: '/referanslar',
        artwork: 'mobile',
      },
      {
        id: 'ref-hilal',
        badge: 'Kurumsal',
        title: 'HİLAL ALÜMİNYUM',
        desc: 'Alüminyum profil, doğrama ve yapı sistemleri için temiz, hızlı kurumsal katalog arayüzü.',
        tags: ['Kurumsal Web', 'Responsive', 'Vitrin'],
        to: '/referanslar',
        artwork: 'architecture',
      },
    ];

    if (dynamicItems.length === 0) return fallbacks;
    if (dynamicItems.length >= 3) return dynamicItems;

    // Combine dynamic products with reference cards to always fill a crisp 3-card row
    const needed = fallbacks.slice(1);
    return [...dynamicItems, ...needed].slice(0, 3);
  }, [products, lang]);

  return (
    <div className="relative overflow-hidden">
      {/* Intro Splash with 18 Orbiting Cursors */}
      <SelfBuildIntro open={showIntro} onComplete={handleIntroComplete} monogram="BN" />

      {/* 18 Live Multiplayer Cursors during assembly */}
      <MultiplayerCursors active={cursorsActive && !showIntro} buildKey={buildKey} />

      {/* ================= HERO SECTION ================= */}
      <section className="relative border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 md:pb-24 md:pt-14">
          {/* Giant Hollow Outlined Background Text + Solid Brand Name */}
          <WireframeBlock
            delay={120}
            wireDuration={720}
            label="Hero / Display"
            builder="Type"
            builderColor="#22c55e"
            buildKey={buildKey}
            scrollTrigger={false}
          >
            <div className="relative select-none">
              <div
                aria-hidden="true"
                className="font-display text-stroke-white text-[18vw] leading-[0.84] tracking-tight sm:text-[128px] lg:text-[168px]"
              >
                SOFTWARE
              </div>

              <div className="-mt-7 sm:-mt-14 lg:-mt-20">
                <p className="font-mono text-xs text-zinc-400 sm:text-sm">Merhaba, biz</p>
                <h1 className="font-display text-6xl leading-[0.9] text-white sm:text-8xl lg:text-[106px]">
                  BNDEVS<span className="text-[#facc15]">.</span>
                </h1>
              </div>
            </div>
          </WireframeBlock>

          {/* Asymmetric 3-Column Hero Content */}
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Left Bio & CTAs */}
            <div className="lg:col-span-5">
              <WireframeBlock
                delay={360}
                wireDuration={760}
                label="Hero / Bio"
                builder="Barış"
                builderColor="#facc15"
                buildKey={buildKey}
                scrollTrigger={false}
              >
                <p className="font-mono text-xs font-semibold text-zinc-300">
                  <span className="mr-2 inline-block h-2 w-2 rounded-sm bg-[#facc15]" />
                  Yazılım stüdyosu ve mühendislik çözümleri
                </p>

                <p className="mt-4 min-h-[5.5rem] text-sm leading-relaxed text-zinc-400 sm:text-base">
                  <TypedText
                    key={buildKey}
                    delay={520}
                    speed={16}
                    buildKey={buildKey}
                    text="Saha ve kurumsal operasyonlar için hızlı Windows masaüstü yazılımları, otomatik 512B lisans sistemleri ve modern dijital vitrinler geliştiriyoruz."
                  />
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/urunler"
                    className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-xs font-bold text-black transition hover:bg-[#facc15]"
                  >
                    Ürünleri İncele
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/hakkimizda"
                    className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#111111] px-5 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-[#facc15] hover:text-[#facc15]"
                  >
                    Kurucuyu Tanı (Hakkımızda)
                  </Link>
                </div>
              </WireframeBlock>
            </div>

            {/* Center Monochrome Studio Emblem Circle */}
            <div className="flex flex-col items-center justify-center lg:col-span-3">
              <WireframeBlock
                delay={580}
                wireDuration={760}
                label="Brand / Emblem"
                builder="Vector"
                builderColor="#eab308"
                buildKey={buildKey}
                scrollTrigger={false}
              >
                <Link to="/hakkimizda" className="group relative flex flex-col items-center">
                  <div className="relative flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-2 border-white/20 bg-[#121212] p-7 shadow-2xl transition duration-300 group-hover:border-[#facc15] sm:h-48 sm:w-48">
                    <img
                      src="/logo.png"
                      alt="BNDEVS"
                      className="h-full w-full object-contain brightness-110 contrast-125 grayscale transition duration-300 group-hover:grayscale-0"
                    />
                  </div>
                  <span className="mt-3 rounded border border-white/15 bg-[#0e0e0e] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300 transition group-hover:border-[#facc15]/60 group-hover:text-[#facc15]">
                    Built by Barış Nevruz
                  </span>
                </Link>
              </WireframeBlock>
            </div>

            {/* Right Panel: "Şu an tezgahta" (On the bench right now) */}
            <div className="lg:col-span-4">
              <WireframeBlock
                delay={760}
                wireDuration={820}
                label="Bench / Status"
                builder="Core"
                builderColor="#3b82f6"
                buildKey={buildKey}
                scrollTrigger={false}
              >
                <div className="rounded-lg border border-white/15 bg-[#0e0e0e] p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-mono text-[11px] text-zinc-400">Şu an tezgahta</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      CANLI
                    </span>
                  </div>

                  <div className="mt-4 space-y-3.5">
                    {BENCH_ITEMS.map((item) => (
                      <div key={item.name}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-200">{item.name}</span>
                          <span className="font-mono text-[10px] text-zinc-500">{item.status}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                            className="h-full rounded-full transition-all duration-700"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </WireframeBlock>
            </div>
          </div>

          {/* Bottom Stats Strip (matching 3 / 83K+ / 2021) */}
          <WireframeBlock
            delay={980}
            wireDuration={680}
            label="Hero / Metrics"
            builder="Grid"
            builderColor="#ef4444"
            buildKey={buildKey}
            scrollTrigger={false}
            className="mt-14 border-t border-white/10 pt-8"
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl text-white sm:text-5xl">99.9%</span>
                <span className="text-xs leading-snug text-zinc-400">
                  Aktif uptime &amp;
                  <br />
                  bulut doğrulama
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl text-[#facc15] sm:text-5xl">512B</span>
                <span className="text-xs leading-snug text-zinc-400">
                  Gömülü otomatik
                  <br />
                  lisans bloğu
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl text-white sm:text-5xl">7/24</span>
                <span className="text-xs leading-snug text-zinc-400">
                  Kesintisiz dağıtım
                  <br />
                  ve destek altyapısı
                </span>
              </div>
            </div>
          </WireframeBlock>
        </div>
      </section>

      {/* ================= THINGS WE'VE SHIPPED (PRODUCTS & REFS) ================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <WireframeBlock
            delay={80}
            wireDuration={650}
            label="Section / Shipped"
            builder="Layout"
            builderColor="#3b82f6"
            buildKey={buildKey}
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-4xl tracking-tight text-white sm:text-6xl">
                  GELİŞTİRDİĞİMİZ ÜRÜNLER
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Sahada kullanılan masaüstü yazılımlar ve canlı dijital vitrin referansları.
                </p>
              </div>
              <Link
                to="/urunler"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#facc15] transition hover:underline"
              >
                Tüm kataloğu gör
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </WireframeBlock>

          {/* 3-Column Card Grid matching DESK BUDDY / DESK RADAR / SPOTIFY MINI */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {showcaseCards.map((card, idx) => (
              <WireframeBlock
                key={card.id}
                delay={140 + idx * 140}
                wireDuration={740}
                label={`Card / 0${idx + 1}`}
                builder={idx === 0 ? 'Native' : idx === 1 ? 'UI' : 'Cloud'}
                builderColor={idx === 0 ? '#facc15' : idx === 1 ? '#06b6d4' : '#22c55e'}
                buildKey={buildKey}
                className="h-full"
              >
                <Link
                  to={card.to}
                  className="group flex h-full flex-col justify-between rounded-md border border-white/15 bg-[#0c0c0c] transition duration-200 hover:border-[#facc15]"
                >
                  <div>
                    {/* Minimalist Yellow & White Line-Art Preview Box */}
                    <div className="flex h-40 items-center justify-center border-b border-white/10 bg-[#090909] p-6 transition group-hover:bg-[#101010]">
                      <CardArtwork variant={card.artwork} />
                    </div>

                    {/* Card Body */}
                    <div className="p-5">
                      <span className="inline-block rounded-sm bg-[#facc15] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                        {card.badge}
                      </span>

                      <h3 className="font-display mt-3 text-2xl tracking-wide text-white transition group-hover:text-[#facc15]">
                        {card.title}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                        {card.desc}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Tech Chips */}
                  <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-5 py-3.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-white/15 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </Link>
              </WireframeBlock>
            ))}
          </div>
        </div>
      </section>

      {/* ================= WHAT WE BUILD WITH (TECH STACK) ================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <WireframeBlock
            delay={80}
            wireDuration={620}
            label="Section / Stack"
            builder="Color"
            builderColor="#facc15"
            buildKey={buildKey}
          >
            <h2 className="font-display text-4xl tracking-tight text-white sm:text-6xl">
              NEYLE GELİŞTİRİYORUZ
            </h2>
          </WireframeBlock>

          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {STACK_ROWS.map((row, rIdx) => (
              <WireframeBlock
                key={row.category}
                delay={140 + rIdx * 130}
                wireDuration={680}
                label={`Stack / ${row.category}`}
                builder="Code"
                builderColor="#fb7185"
                buildKey={buildKey}
              >
                <div className="grid items-center gap-4 py-6 md:grid-cols-12">
                  <div className="md:col-span-2">
                    <span className="font-mono text-xs text-zinc-400">{row.category}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 md:col-span-10">
                    {row.items.map((tech, idx) => (
                      <span
                        key={tech}
                        className={
                          idx === 0
                            ? 'font-display rounded-sm bg-[#facc15] px-4 py-1.5 text-base tracking-wider text-black'
                            : 'font-display rounded-sm border border-white/15 bg-[#101010] px-4 py-1.5 text-base tracking-wider text-zinc-200 transition hover:border-white/40 hover:text-white'
                        }
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </WireframeBlock>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 760-CURSOR FINALE & CTA ================= */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          {/* 760 White Cursors Forming BNDEVS -> KEŞFET */}
          <CursorSwarmFinale words={['BNDEVS', 'KEŞFET']} />

          <WireframeBlock
            delay={100}
            wireDuration={640}
            label="Finale / CTA"
            builder="Deploy"
            builderColor="#2dd4bf"
            buildKey={buildKey}
            className="mt-4"
          >
            <h2 className="font-display text-4xl tracking-tight text-white sm:text-6xl">
              BİRLİKTE BİR ŞEY Mİ YAPALIM?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
              Kurumsal masaüstü yazılımlar, otomatik lisans altyapıları ve özel dijital vitrin projeleri geliştiriyoruz.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/iletisim"
                className="inline-flex items-center gap-2 rounded-md bg-[#facc15] px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-black transition hover:bg-[#fde047]"
              >
                İletişime Geç
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/hakkimizda"
                className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#111111] px-6 py-3 text-xs font-semibold text-zinc-200 transition hover:border-[#facc15] hover:text-[#facc15]"
              >
                Hakkımızda &amp; Hikayemiz
              </Link>
            </div>

            {/* Interactive Replay Hint (matching "Press R to watch it again") */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] text-zinc-500">
              <span>Bu sayfa 18 imleç tarafından canlı oluşturuldu.</span>
              <button
                type="button"
                onClick={replayBuild}
                className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/[0.04] px-2.5 py-1 text-zinc-300 transition hover:border-[#facc15] hover:text-[#facc15]"
              >
                <RotateCcw className="h-3 w-3" />
                Tekrar izlemek için <kbd className="font-bold text-[#facc15]">R</kbd> tuşuna bas
              </button>
            </div>
          </WireframeBlock>
        </div>
      </section>
    </div>
  );
}
