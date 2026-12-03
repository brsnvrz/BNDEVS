import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  Package,
  Smartphone,
  Info,
  Mail,
  Palette,
  Zap,
  LogIn,
  UserPlus,
  X,
  ArrowRight,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { setTheme, toggleWarp, warpMode } = useTheme();
  const { user, openAuthModal } = useAuth();

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    function onCustomOpen() {
      setOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('bndevs:open-cmd', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('bndevs:open-cmd', onCustomOpen);
    };
  }, []);

  const commands = useMemo(
    () => [
      { id: 'home', label: 'Ana Sayfa', group: 'Sayfalar', icon: Home, run: () => navigate('/') },
      { id: 'products', label: 'Tüm Ürünler', group: 'Sayfalar', icon: Package, run: () => navigate('/urunler') },
      {
        id: 'santiye',
        label: 'Şantiye Uygulaması',
        group: 'Sayfalar',
        icon: Package,
        run: () => navigate('/urunler/santiye-uygulamasi'),
      },
      {
        id: 'refs',
        label: 'Canlı Referanslar (Telefon Önizleme)',
        group: 'Sayfalar',
        icon: Smartphone,
        run: () => navigate('/referanslar'),
      },
      { id: 'about', label: 'Hakkımızda', group: 'Sayfalar', icon: Info, run: () => navigate('/hakkimizda') },
      { id: 'contact', label: 'İletişim & Destek', group: 'Sayfalar', icon: Mail, run: () => navigate('/iletisim') },
      {
        id: 'warp',
        label: warpMode ? 'Hiper Hız Modunu Kapat' : 'Hiper Hız (Warp Speed) Modunu Aç',
        group: 'Dinamik Efektler',
        icon: Zap,
        run: () => toggleWarp(),
      },
      {
        id: 't-nebula',
        label: 'Tema: Royal Nebula (Mor / Pembe / Altın)',
        group: 'Temalar',
        icon: Palette,
        run: () => setTheme('nebula'),
      },
      {
        id: 't-emerald',
        label: 'Tema: Cyber Emerald (Zümrüt / Turkuaz)',
        group: 'Temalar',
        icon: Palette,
        run: () => setTheme('emerald'),
      },
      {
        id: 't-crimson',
        label: 'Tema: Crimson Gold (Yakut / Altın)',
        group: 'Temalar',
        icon: Palette,
        run: () => setTheme('crimson'),
      },
      ...(!user
        ? [
            {
              id: 'login',
              label: 'Giriş Yap',
              group: 'Hesap',
              icon: LogIn,
              run: () => openAuthModal('login'),
            },
            {
              id: 'register',
              label: 'Yeni Hesap Oluştur (Kayıt Ol)',
              group: 'Hesap',
              icon: UserPlus,
              run: () => openAuthModal('register'),
            },
          ]
        : []),
    ],
    [navigate, setTheme, toggleWarp, warpMode, user, openAuthModal]
  );

  const filtered = commands.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.group.toLowerCase().includes(query.toLowerCase())
  );

  function execute(cmd) {
    setOpen(false);
    setQuery('');
    cmd.run();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 p-4 pt-16 backdrop-blur-md sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="aurora-border-card w-full max-w-lg rounded-2xl shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 text-fuchsia-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Sayfa, tema veya Hiper Hız komutu ara..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">Eşleşen komut bulunamadı.</p>
              ) : (
                filtered.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => execute(cmd)}
                      className="group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs text-slate-200 transition hover:bg-white/10 hover:text-white"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-fuchsia-300 group-hover:scale-110 group-hover:bg-fuchsia-500/20">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span>
                          <span className="block font-semibold">{cmd.label}</span>
                          <span className="text-[10px] text-slate-400">{cmd.group}</span>
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition group-hover:translate-x-1 group-hover:text-fuchsia-300" />
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[10px] text-slate-400">
              <span>BNDEVS Komut Merkezi</span>
              <span className="font-mono">ESC kapat • CTRL+K aç</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
