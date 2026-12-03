import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#05030d]/90 backdrop-blur-2xl">
      {/* Animated glowing top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] overflow-hidden"
      >
        <div
          style={{
            background:
              'linear-gradient(90deg, transparent, rgb(var(--a1)), rgb(var(--a2)), rgb(var(--a3)), transparent)',
          }}
          className="animate-beam h-full w-1/3"
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandLogo className="h-9 w-9" />
              <span className="text-lg font-extrabold tracking-tight text-white">
                BN<span className="animate-gradient-text">DEVS</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Modern, güvenilir ve ölçeklenebilir masaüstü yazılımları ve dijital vitrin
              platformları geliştiren yeni nesil yazılım stüdyosu.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Tüm Servisler Aktif
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">Keşfet</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link to="/urunler" className="transition hover:text-white">
                  Ürün Kataloğu
                </Link>
              </li>
              <li>
                <Link to="/referanslar" className="transition hover:text-white">
                  Canlı Referanslar
                </Link>
              </li>
              <li>
                <Link to="/hakkimizda" className="transition hover:text-white">
                  Hakkımızda
                </Link>
              </li>
            </ul>
          </div>

          {/* CTA / Support Column */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Destek & İletişim
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Kurumsal lisanslama, özel yazılım geliştirme veya teknik destek için doğrudan bize
              ulaşabilirsiniz.
            </p>
            <Link
              to="/iletisim"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
              İletişim Sayfasına Git
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} BNDEVS. Tüm hakları saklıdır.</p>
          <p>Otomatik Lisanslama & Güvenli Dağıtım Altyapısı</p>
        </div>
      </div>
    </footer>
  );
}
