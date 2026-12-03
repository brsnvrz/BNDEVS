import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShieldCheck, LogIn, UserPlus, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './BrandLogo.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Ana Sayfa', end: true },
  { to: '/urunler', label: 'Ürünler' },
  { to: '/referanslar', label: 'Referanslar' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/iletisim', label: 'İletişim' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, openAuthModal } = useAuth();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-violet-500/15 bg-[#070512]/75 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: -5, scale: 1.09 }}
            transition={{ type: 'spring', stiffness: 360, damping: 16 }}
            className="rounded-xl shadow-lg shadow-violet-500/20"
          >
            <BrandLogo className="h-9 w-9" />
          </motion.div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-white">
              BN<span className="animate-gradient-text">DEVS</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-violet-300/60">
              Software Studio
            </span>
          </div>
        </Link>

        {/* Desktop Nav with Animated Active Pill */}
        <nav className="hidden items-center gap-1 rounded-full border border-violet-500/20 bg-violet-950/35 p-1 backdrop-blur-md md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isActive ? 'text-white' : 'text-violet-200/70 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full border border-fuchsia-400/40 bg-gradient-to-r from-violet-600/40 via-fuchsia-500/30 to-sky-500/30 shadow-[0_0_16px_rgba(192,132,252,0.35)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user?.isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-2 text-xs font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500 hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Paneli
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-950/50 px-3 py-2 text-xs font-medium text-violet-200">
                <User className="h-3.5 w-3.5 text-fuchsia-400" />
                <span className="max-w-[150px] truncate">{user.email}</span>
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-xl border border-violet-500/20 bg-violet-950/40 px-3 py-2 text-xs font-medium text-violet-200/80 transition hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Çıkış
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-950/40 px-3.5 py-2 text-xs font-semibold text-violet-100 transition hover:border-fuchsia-400/50 hover:bg-violet-900/50"
              >
                <LogIn className="h-3.5 w-3.5" />
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="shimmer-btn relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-fuchsia-500/25 transition hover:brightness-110"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Kayıt Ol
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 md:hidden"
          aria-label="Menü"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-800 bg-slate-950/95 px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `text-sm font-medium ${isActive ? 'text-cyan-400' : 'text-slate-300 hover:text-white'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="mt-2 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                {user ? (
                  <>
                    <span className="w-full truncate text-xs text-cyan-300">{user.email}</span>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                      className="flex-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300"
                    >
                      Çıkış Yap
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
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                    >
                      Giriş Yap
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAuthModal('register');
                      }}
                      className="flex-1 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950"
                    >
                      Kayıt Ol
                    </button>
                  </>
                )}
                {user?.isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="w-full rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-center text-xs font-semibold text-cyan-300"
                  >
                    Admin Paneli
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
