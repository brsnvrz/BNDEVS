import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function LanguageDropdown({ align = 'right', compact = false }) {
  const { lang, setLang, langInfo, languages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('nav.changeLanguage')}
        title={t('nav.changeLanguage')}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 ${
          compact ? 'px-2 py-2 text-[11px]' : 'px-2.5 py-2 text-[11px]'
        }`}
      >
        <Globe className="h-3.5 w-3.5 text-fuchsia-300" />
        <span className="font-mono tracking-wider">{langInfo.short}</span>
        <ChevronDown
          className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={t('nav.changeLanguage')}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute top-full z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-white/15 bg-[#0b071a]/95 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-2xl ${
              align === 'left' ? 'left-0' : 'right-0'
            }`}
          >
            <div className="max-h-72 overflow-y-auto py-0.5">
              {languages.map((item) => {
                const isActive = item.code === lang;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => {
                      setLang(item.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                      isActive
                        ? 'bg-fuchsia-500/20 font-semibold text-white'
                        : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="w-6 font-mono text-[10px] font-bold uppercase text-slate-400">
                        {item.short}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {isActive && <Check className="h-3.5 w-3.5 text-fuchsia-300" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
