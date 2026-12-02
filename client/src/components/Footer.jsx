import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950">
                <Terminal className="h-4 w-4 stroke-[2.5]" />
              </div>
              <span className="text-base font-extrabold tracking-tight text-white">
                BN<span className="text-cyan-400">DEVS</span>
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
