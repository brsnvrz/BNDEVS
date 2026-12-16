import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import BrandLogo from './BrandLogo.jsx';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-white/10 bg-[#080808]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 items-center justify-center rounded-md border border-white/15 bg-[#111111] px-2">
                <BrandLogo className="h-5 w-auto drop-shadow-[0_0_8px_rgba(34,211,238,0.35)]" />
              </div>
              <span className="text-base font-extrabold tracking-tight text-white" dir="ltr">
                BN<span className="animate-gradient-text">DEVS</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              {t('footer.tagline')}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22d3ee]" />
              {t('footer.servicesActive')}
            </div>
          </div>

          {/* Links */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              {t('footer.explore')}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/" className="transition hover:text-[#22d3ee]">
                  {t('footer.home')}
                </Link>
              </li>
              <li>
                <Link to="/urunler" className="transition hover:text-[#22d3ee]">
                  {t('footer.catalog')}
                </Link>
              </li>
              <li>
                <Link to="/referanslar" className="transition hover:text-[#22d3ee]">
                  {t('footer.liveRefs')}
                </Link>
              </li>
              <li>
                <Link to="/hakkimizda" className="transition hover:text-[#22d3ee]">
                  {t('footer.about')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              {t('footer.supportTitle')}
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-zinc-400">
              {t('footer.supportDesc')}
            </p>
            <Link
              to="/iletisim"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#121212] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
            >
              {t('footer.goToContact')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-500 sm:flex-row">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.infra')}</p>
        </div>
      </div>
    </footer>
  );
}
