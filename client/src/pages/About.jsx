import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Database, Layers, Lock, RotateCcw } from 'lucide-react';
import MultiplayerCursors from '../components/selfbuild/MultiplayerCursors.jsx';
import { WireframeBlock, TypedText } from '../components/selfbuild/WireframeBlock.jsx';

const MILESTONES = [
  {
    year: '2021',
    text: 'İlk kod satırları ve masaüstü uygulama geliştirme denemeleri.',
  },
  {
    year: '2022',
    text: 'Modern web teknolojileri, React, Node.js ve veritabanı mimarileri.',
  },
  {
    year: '2023',
    text: 'Saha ve mühendislik operasyonlarındaki Excel karmaşasını çözen ilk araçlar.',
  },
  {
    year: '2024',
    text: '512 byte gömülü otomatik lisanslama ve bulut doğrulama motorunun tasarımı.',
  },
  {
    year: '2025',
    text: 'BNDEVS markasının doğuşu — Şantiye Uygulaması ve Almir / Hilal vitrinleri.',
  },
  {
    year: '2026',
    text: 'Çok ürünlü BNDEVS yazılım dağıtım ve lisans platformu yayında.',
  },
];

const PILLARS = [
  {
    id: 'desktop',
    icon: Cpu,
    badge: 'Native Performans',
    title: 'Yerel Masaüstü Gücü',
    desc: 'Tarayıcı kısıtlamalarına takılmayan, düşük gecikmeli ve büyük şantiye/işletme verilerini anında işleyen yerel masaüstü mimarisi.',
    bullets: [
      'İnternet dalgalanmalarında kesintisiz çalışma',
      'Hızlı PDF & Excel rapor üretimi',
      'Windows 10 / 11 (64-bit) tam optimizasyon',
    ],
  },
  {
    id: 'license',
    icon: Lock,
    badge: '512B Gömülü Blok',
    title: 'Akıllı Otomatik Lisanslama',
    desc: 'İndirme anında her kullanıcıya özel benzersiz lisans üretilir ve .exe kurulum dosyasının sonuna bellek tüketmeden stream edilerek gömülür.',
    bullets: [
      'Kurulum sonrası tek adımda otomatik aktivasyon',
      'SHA-256 güvenli hesap doğrulama',
      '1 e-posta = 1 deneme kuralı ve kurumsal yönetim',
    ],
  },
  {
    id: 'cloud',
    icon: Database,
    badge: 'Neon PostgreSQL',
    title: 'Bulut Tabanlı Lisans Yönetimi',
    desc: 'Tüm lisanslar güvenli bulut veritabanı ile anlık senkronize olur. Plan yükseltme ve anlık iptal (Kill Switch) tek merkezden yönetilir.',
    bullets: [
      'Deneme sürümünden Sınırsız pakete anında geçiş',
      'Merkezi admin panelinden canlı kontrol',
      'Kesintisiz güncelleme ve destek takibi',
    ],
  },
  {
    id: 'ecosystem',
    icon: Layers,
    badge: 'Modüler Altyapı',
    title: 'Çok Ürünlü Ekosistem',
    desc: 'BNDEVS tek bir uygulama değil; Şantiye Uygulaması ile başlayan ve farklı sektörlere uzanan büyüyen bir yazılım stüdyosudur.',
    bullets: [
      'Tek BNDEVS üyeliği ile tüm ürünlere erişim',
      'Standartlaştırılmış modern tasarım dili',
      'Sürekli büyüyen ürün ve referans kataloğu',
    ],
  },
];

export default function About() {
  const [activeTab, setActiveTab] = useState('desktop');
  const [buildKey, setBuildKey] = useState(0);

  const currentPillar = PILLARS.find((p) => p.id === activeTab) || PILLARS[0];
  const CurrentIcon = currentPillar.icon;

  const replayBuild = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setBuildKey((k) => k + 1);
  }, []);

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

  return (
    <div className="relative overflow-hidden">
      <MultiplayerCursors active buildKey={buildKey} />

      {/* ================= FOUNDER INTRO HERO ================= */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 md:pb-24 md:pt-14">
          <WireframeBlock
            delay={80}
            wireDuration={680}
            label="About / Display"
            builder="Type"
            builderColor="#22c55e"
            buildKey={buildKey}
            scrollTrigger={false}
          >
            <div className="relative select-none">
              <div
                aria-hidden="true"
                className="font-display text-stroke-white text-[17vw] leading-[0.84] tracking-tight sm:text-[124px] lg:text-[158px]"
              >
                DEVELOPER
              </div>

              <div className="-mt-7 sm:-mt-14 lg:-mt-20">
                <p className="font-mono text-xs text-zinc-400 sm:text-sm">Merhaba, ben</p>
                <h1 className="font-display text-6xl leading-[0.9] text-white sm:text-8xl lg:text-[102px]">
                  BARIŞ NEVRUZ<span className="text-[#facc15]">.</span>
                </h1>
              </div>
            </div>
          </WireframeBlock>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Personal Bio */}
            <div className="lg:col-span-7">
              <WireframeBlock
                delay={280}
                wireDuration={740}
                label="Founder / Bio"
                builder="Barış"
                builderColor="#facc15"
                buildKey={buildKey}
                scrollTrigger={false}
              >
                <p className="font-mono text-xs font-semibold text-zinc-300">
                  <span className="mr-2 inline-block h-2 w-2 rounded-sm bg-[#facc15]" />
                  BNDEVS Kurucusu &amp; Full-Stack / Masaüstü Yazılım Geliştiricisi
                </p>

                <p className="mt-4 min-h-[5.5rem] text-sm leading-relaxed text-zinc-400 sm:text-base">
                  <TypedText
                    key={buildKey}
                    delay={420}
                    speed={15}
                    buildKey={buildKey}
                    text="Gerçek saha ve işletme problemlerini çözen hızlı Windows masaüstü uygulamaları, otomatik 512 byte lisans dağıtım sistemleri ve modern web vitrinleri tasarlayıp geliştiriyorum."
                  />
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/urunler"
                    className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-xs font-bold text-black transition hover:bg-[#facc15]"
                  >
                    Ürünlerimi Gör
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/iletisim"
                    className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-[#111111] px-5 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-[#facc15] hover:text-[#facc15]"
                  >
                    İletişime Geç
                  </Link>
                </div>
              </WireframeBlock>
            </div>

            {/* Founder Monochrome Circular Portrait / Monogram Card */}
            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <WireframeBlock
                delay={480}
                wireDuration={760}
                label="Founder / Avatar"
                builder="Vector"
                builderColor="#eab308"
                buildKey={buildKey}
                scrollTrigger={false}
              >
                <div className="flex flex-col items-center">
                  <div className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border-2 border-white/25 bg-[#111111] shadow-2xl sm:h-56 sm:w-56">
                    <div className="flex flex-col items-center justify-center text-center">
                      <span className="font-display text-6xl tracking-wider text-white sm:text-7xl">
                        BN<span className="text-[#facc15]">.</span>
                      </span>
                      <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                        BARIŞ NEVRUZ
                      </span>
                    </div>
                  </div>
                  <span className="mt-3 rounded border border-white/15 bg-[#0e0e0e] px-3 py-0.5 font-mono text-[10px] text-zinc-300">
                    Built in public • BNDEVS
                  </span>
                </div>
              </WireframeBlock>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW I GOT HERE (STORY + TIMELINE) ================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Column: Narrative + Yellow Quote Box */}
            <div className="lg:col-span-6">
              <WireframeBlock
                delay={100}
                wireDuration={680}
                label="Story / Narrative"
                builder="Barış"
                builderColor="#facc15"
                buildKey={buildKey}
              >
                <h2 className="font-display text-4xl tracking-tight text-white sm:text-6xl">
                  BURAYA NASIL GELDİM
                </h2>

                <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  <p>
                    <strong className="text-white">BNDEVS</strong>, gerçek sahada yaşanan somut bir
                    problemden doğdu: inşaat ve mühendislik operasyonlarındaki dağınık Excel
                    tablolarını, yavaş raporlamayı ve karmaşık lisans süreçlerini tek bir hızlı
                    masaüstü yazılımda toplama hedefiyle yola çıktım.
                  </p>
                  <p>
                    Yazılım benim için her zaman önce hız ve netlik demektir. Hem Windows masaüstü
                    uygulamalarını hem de markalar için mobil öncelikli modern dijital vitrinleri
                    uçtan uca kendim tasarlayıp geliştiriyorum.
                  </p>
                </div>

                {/* Iconic Yellow-Bordered Quote Box (from video) */}
                <blockquote className="mt-7 border-l-2 border-[#facc15] bg-white/[0.03] px-5 py-4 text-sm font-medium italic leading-relaxed text-zinc-200">
                  &ldquo;Karmaşık bir iş akışını tek tıkla sadeleştiremiyorsam, o yazılımı henüz
                  bitirmemişim demektir.&rdquo;
                </blockquote>
              </WireframeBlock>
            </div>

            {/* Right Column: Year-by-Year Yellow Numeral Timeline (exact video layout) */}
            <div className="lg:col-span-6">
              <WireframeBlock
                delay={220}
                wireDuration={760}
                label="Story / Timeline"
                builder="Grid"
                builderColor="#3b82f6"
                buildKey={buildKey}
              >
                <div className="space-y-4">
                  {MILESTONES.map((m) => (
                    <div
                      key={m.year}
                      className="group grid grid-cols-12 items-center gap-3 rounded-md border border-white/10 bg-[#0d0d0d] px-4 py-3.5 transition hover:border-[#facc15]/60"
                    >
                      <span className="font-display col-span-3 text-2xl tracking-wide text-[#facc15] sm:col-span-2 sm:text-3xl">
                        {m.year}
                      </span>
                      <p className="col-span-9 text-xs leading-relaxed text-zinc-300 sm:col-span-10 sm:text-sm">
                        {m.text}
                      </p>
                    </div>
                  ))}
                </div>
              </WireframeBlock>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ARCHITECTURE PILLARS ================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <WireframeBlock
            delay={80}
            wireDuration={620}
            label="Tech / Architecture"
            builder="Core"
            builderColor="#22c55e"
            buildKey={buildKey}
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#facc15]">
              Teknik Altyapı
            </p>
            <h2 className="font-display mt-2 text-4xl tracking-tight text-white sm:text-5xl">
              BNDEVS YAZILIMLARI NASIL ÇALIŞIR?
            </h2>
          </WireframeBlock>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Tab Selector */}
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              {PILLARS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-3.5 rounded-md border p-4 text-left transition ${
                      active
                        ? 'border-[#facc15] bg-[#141414] text-white'
                        : 'border-white/10 bg-[#0c0c0c] text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded ${
                        active ? 'bg-[#facc15] text-black' : 'bg-white/[0.06] text-[#facc15]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="font-mono text-[10px] text-zinc-500">{item.badge}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Panel */}
            <div className="lg:col-span-7">
              <div className="flex h-full flex-col justify-between rounded-md border border-white/15 bg-[#0d0d0d] p-7">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#facc15] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                    <CurrentIcon className="h-3 w-3" />
                    {currentPillar.badge}
                  </span>
                  <h3 className="font-display mt-4 text-3xl tracking-wide text-white">
                    {currentPillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                    {currentPillar.desc}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {currentPillar.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2.5 text-sm text-zinc-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#facc15]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <Link
                    to="/urunler"
                    className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#facc15] hover:underline"
                  >
                    Bu altyapıyı kullanan ürünleri incele
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BOTTOM CTA ================= */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-md border border-white/15 bg-[#0e0e0e] p-8 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-3xl tracking-wide text-white">
                PROJENİZ İÇİN BİRLİKTE ÇALIŞALIM
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Kurumsal lisanslama, masaüstü yazılım veya özel dijital vitrin talepleriniz için
                doğrudan ulaşın.
              </p>
            </div>
            <Link
              to="/iletisim"
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#facc15] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-black transition hover:bg-[#fde047]"
            >
              İletişime Geç
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 flex items-center justify-center font-mono text-[11px] text-zinc-500">
            <button
              type="button"
              onClick={replayBuild}
              className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/[0.03] px-3 py-1.5 text-zinc-300 transition hover:border-[#facc15] hover:text-[#facc15]"
            >
              <RotateCcw className="h-3 w-3" />
              Wireframe animasyonunu tekrar izlemek için <kbd className="font-bold text-[#facc15]">R</kbd> tuşuna bas
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
