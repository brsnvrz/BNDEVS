import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import BrandLogo from './BrandLogo.jsx';

export default function Footer() {
  const { t } = useLanguage();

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
              <BrandLogo className="h-9 w-auto drop-shadow-[0_0_10px_rgba(56,189,248,0.35)]" />
              <span className="text-lg font-extrabold tracking-tight text-white" dir="ltr">
                BN<span className="animate-gradient-text">DEVS</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {t('footer.tagline')}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {t('footer.servicesActive')}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              {t('footer.explore')}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="transition hover:text-white">
                  {t('footer.home')}
                </Link>
              </li>
              <li>
                <Link to="/urunler" className="transition hover:text-white">
                  {t('footer.catalog')}
                </Link>
              </li>
              <li>
                <Link to="/referanslar" className="transition hover:text-white">
                  {t('footer.liveRefs')}
                </Link>
              </li>
              <li>
                <Link to="/hakkimizda" className="transition hover:text-white">
                  {t('footer.about')}
                </Link>
              </li>
            </ul>
          </div>

          {/* CTA / Support Column */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              {t('footer.supportTitle')}
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {t('footer.supportDesc')}
            </p>
            <Link
              to="/iletisim"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
              {t('footer.goToContact')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.infra')}</p>
        </div>
      </div>
    </footer>
  );
}
