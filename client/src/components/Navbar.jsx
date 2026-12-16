import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShieldCheck, LogIn, UserPlus, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import LanguageDropdown from './LanguageDropdown.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout, openAuthModal } = useAuth();
  const { t, langInfo } = useLanguage();
  const location = useLocation();

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/urunler', label: t('nav.products') },
    { to: '/referanslar', label: t('nav.references') },
    { to: '/hakkimizda', label: t('nav.about') },
    { to: '/iletisim', label: t('nav.contact') },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dropdownAlign = langInfo.dir === 'rtl' ? 'left' : 'right';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'border-b border-white/10 bg-[#080808]/92 backdrop-blur-xl'
          : 'border-b border-white/[0.06] bg-[#080808]/75 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Left: Monogram Square + Brand Name (Ravi-style) */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-white/20 bg-[#141414] transition group-hover:border-[#facc15]">
            <span className="font-display text-sm tracking-wider text-white group-hover:text-[#facc15]">
              BN
            </span>
          </div>
          <div className="flex items-baseline gap-2" dir="ltr">
            <span className="text-sm font-bold tracking-tight text-white">BNDEVS</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-zinc-500 sm:inline">
              Software Studio
            </span>
          </div>
        </Link>

        {/* Center/Right Navigation Links */}
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`relative py-1 text-xs font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-[#facc15]"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls + Availability Status Pill */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/iletisim"
            className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-zinc-300 transition hover:border-[#facc15]/60 hover:text-white lg:inline-flex"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Yeni projelere açık
          </Link>

          <LanguageDropdown align={dropdownAlign} />

          {user?.isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#facc15]/40 bg-[#facc15]/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#facc15] transition hover:bg-[#facc15] hover:text-black"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('nav.admin')}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs font-medium text-zinc-200">
                <User className="h-3.5 w-3.5 text-[#facc15]" />
                <span className="max-w-[110px] truncate">{user.email}</span>
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-transparent px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white/35 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                {t('nav.login')}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#facc15] px-3 py-1.5 text-xs font-bold text-black transition hover:bg-[#fde047]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {t('nav.register')}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageDropdown align={dropdownAlign} compact />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-md border border-white/15 bg-[#121212] p-2 text-zinc-200"
            aria-label={t('nav.menu')}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/10 bg-[#080808]/98 px-4 py-4 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `text-sm font-medium ${isActive ? 'text-[#facc15]' : 'text-zinc-300 hover:text-white'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="mt-2 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                {user ? (
                  <>
                    <span className="w-full truncate font-mono text-xs text-[#facc15]">
                      {user.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                      className="flex-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300"
                    >
                      {t('nav.logoutFull')}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAuthModal('login');
                      }}
                      className="flex-1 rounded-md border border-white/15 bg-[#121212] px-3 py-2 text-xs font-semibold text-white"
                    >
                      {t('nav.login')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAuthModal('register');
                      }}
                      className="flex-1 rounded-md bg-[#facc15] px-3 py-2 text-xs font-bold text-black"
                    >
                      {t('nav.register')}
                    </button>
                  </>
                )}
                {user?.isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="w-full rounded-md border border-[#facc15]/40 bg-[#facc15]/10 px-3 py-2 text-center text-xs font-semibold text-[#facc15]"
                  >
                    {t('nav.adminPanel')}
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
