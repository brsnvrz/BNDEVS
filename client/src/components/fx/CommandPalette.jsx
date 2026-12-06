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
  Globe,
  LogIn,
  UserPlus,
  X,
  ArrowRight,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { setTheme } = useTheme();
  const { user, openAuthModal } = useAuth();
  const { t, languages, setLang } = useLanguage();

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
      { id: 'home', label: t('cmd.home'), group: t('cmd.pages'), icon: Home, run: () => navigate('/') },
      { id: 'products', label: t('cmd.allProducts'), group: t('cmd.pages'), icon: Package, run: () => navigate('/urunler') },
      {
        id: 'santiye',
        label: t('cmd.siteApp'),
        group: t('cmd.pages'),
        icon: Package,
        run: () => navigate('/urunler/santiye-uygulamasi'),
      },
      {
        id: 'refs',
        label: t('cmd.liveRefs'),
        group: t('cmd.pages'),
        icon: Smartphone,
        run: () => navigate('/referanslar'),
      },
      { id: 'about', label: t('cmd.about'), group: t('cmd.pages'), icon: Info, run: () => navigate('/hakkimizda') },
      { id: 'contact', label: t('cmd.contact'), group: t('cmd.pages'), icon: Mail, run: () => navigate('/iletisim') },
      {
        id: 't-nebula',
        label: t('cmd.themeNebula'),
        group: t('cmd.themes'),
        icon: Palette,
        run: () => setTheme('nebula'),
      },
      {
        id: 't-emerald',
        label: t('cmd.themeEmerald'),
        group: t('cmd.themes'),
        icon: Palette,
        run: () => setTheme('emerald'),
      },
      {
        id: 't-crimson',
        label: t('cmd.themeCrimson'),
        group: t('cmd.themes'),
        icon: Palette,
        run: () => setTheme('crimson'),
      },
      ...languages.map((item) => ({
        id: `lang-${item.code}`,
        label: `${item.label} (${item.short})`,
        group: t('cmd.languages'),
        icon: Globe,
        run: () => setLang(item.code),
      })),
      ...(!user
        ? [
            {
              id: 'login',
              label: t('cmd.login'),
              group: t('cmd.account'),
              icon: LogIn,
              run: () => openAuthModal('login'),
            },
            {
              id: 'register',
              label: t('cmd.register'),
              group: t('cmd.account'),
              icon: UserPlus,
              run: () => openAuthModal('register'),
            },
          ]
        : []),
    ],
    [navigate, setTheme, user, openAuthModal, t, languages, setLang]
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
                placeholder={t('cmd.placeholder')}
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
                <p className="py-8 text-center text-xs text-slate-400">{t('cmd.noResults')}</p>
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
              <span>{t('cmd.footerTitle')}</span>
              <span className="font-mono">{t('cmd.footerHint')}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
