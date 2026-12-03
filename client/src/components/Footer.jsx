import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-violet-500/15 bg-[#070512]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8" />
              <span className="text-base font-extrabold tracking-tight text-white">
                BN<span className="animate-gradient-text">DEVS</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm text-slate-400">
              BNDEVS tarafından geliştirilen modern, güvenilir ve ölçeklenebilir masaüstü
              yazılım çözümleri.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-400">
            <Link to="/" className="transition hover:text-white">
              Ana Sayfa
            </Link>
            <Link to="/urunler" className="transition hover:text-white">
              Ürünler
            </Link>
            <Link to="/referanslar" className="transition hover:text-white">
              Referanslar
            </Link>
            <Link to="/hakkimizda" className="transition hover:text-white">
              Hakkımızda
            </Link>
            <Link to="/iletisim" className="transition hover:text-white">
              İletişim
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-900 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} BNDEVS. Tüm hakları saklıdır.</p>
          <p>Otomatik Lisanslama & Güvenli Dağıtım Altyapısı</p>
        </div>
      </div>
    </footer>
  );
}
