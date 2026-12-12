import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShieldCheck, LogIn, UserPlus, LogOut, User, Palette } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import BrandLogo from './BrandLogo.jsx';
import LanguageDropdown from './LanguageDropdown.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout, openAuthModal } = useAuth();
  const { cycleTheme, themeInfo } = useTheme();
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
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dropdownAlign = langInfo.dir === 'rtl' ? 'left' : 'right';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#06040f]/85 shadow-[0_8px_36px_rgba(0,0,0,0.55)] backdrop-blur-2xl'
          : 'border-b border-white/5 bg-[#06040f]/55 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: -8, scale: 1.12 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 16 }}
            className="drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]"
          >
            <BrandLogo className="h-9 w-auto" />
          </motion.div>
          <div className="leading-tight">
            <span className="flex text-base font-extrabold tracking-tight text-white" dir="ltr">
              {'BNDEVS'.split('').map((ch, idx) => (
                <motion.span
                  key={idx}
                  whileHover={{ y: -5, scale: 1.25 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 14 }}
                  className={idx >= 2 ? 'animate-gradient-text inline-block' : 'inline-block'}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400">
              {t('nav.studioSubtitle')}
            </span>
          </div>
        </Link>

        {/* Desktop Nav with Animated Active Pill */}
        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md md:flex">
          {navItems.map((item) => {
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(var(--a1),0.45), rgba(var(--a2),0.35))',
                      borderColor: 'rgba(var(--a2), 0.5)',
                      boxShadow: '0 0 18px rgba(var(--a1), 0.35)',
                    }}
                    className="absolute inset-0 rounded-full border"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {/* Flag-Free Language Dropdown */}
          <LanguageDropdown align={dropdownAlign} />

          {/* Live Theme Switcher */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={cycleTheme}
            title={t('nav.changeTheme', { theme: themeInfo.name })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-2 text-[11px] font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10"
          >
            <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${themeInfo.dot}`} />
            <Palette className="h-3.5 w-3.5 text-slate-300" />
          </motion.button>

          {user?.isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-2 text-xs font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500 hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('nav.admin')}
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200">
                <User className="h-3.5 w-3.5 text-fuchsia-400" />
                <span className="max-w-[130px] truncate">{user.email}</span>
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-white/30 hover:bg-white/10"
              >
                <LogIn className="h-3.5 w-3.5" />
                {t('nav.login')}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="shimmer-btn theme-btn-primary relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl px-4 py-2 text-xs font-bold text-white transition"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {t('nav.register')}
              </button>
            </>
          )}
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageDropdown align={dropdownAlign} compact />
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={t('nav.changeTheme', { theme: themeInfo.name })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] p-2 text-slate-200"
          >
            <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${themeInfo.dot}`} />
            <Palette className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] p-2 text-slate-200"
            aria-label={t('nav.menu')}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 bg-[#06040f]/95 px-4 py-4 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `text-sm font-medium ${isActive ? 'text-fuchsia-300' : 'text-slate-300 hover:text-white'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="mt-2 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                {user ? (
                  <>
                    <span className="w-full truncate text-xs text-fuchsia-300">{user.email}</span>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                      className="flex-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300"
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
                      className="flex-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white"
                    >
                      {t('nav.login')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAuthModal('register');
                      }}
                      className="theme-btn-primary flex-1 rounded-lg px-3 py-2 text-xs font-bold text-white"
                    >
                      {t('nav.register')}
                    </button>
                  </>
                )}
                {user?.isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="w-full rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-2 text-center text-xs font-semibold text-fuchsia-200"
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
