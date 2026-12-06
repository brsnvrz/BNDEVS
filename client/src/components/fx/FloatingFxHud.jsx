import React from 'react';
import { motion } from 'framer-motion';
import { Palette, Command } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function FloatingFxHud() {
  const { cycleTheme, themeInfo } = useTheme();
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7, duration: 0.45 }}
      className="fixed bottom-4 left-4 z-40 flex items-center gap-1.5 rounded-2xl border border-white/15 bg-[#090616]/85 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl"
    >
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={cycleTheme}
        title={t('hud.themeTooltip', { theme: themeInfo.name })}
        className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3 py-1.5 text-[11px] font-semibold text-slate-100 transition hover:bg-white/15"
      >
        <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${themeInfo.dot}`} />
        <Palette className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{themeInfo.name}</span>
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => window.dispatchEvent(new Event('bndevs:open-cmd'))}
        title={t('hud.cmdTooltip')}
        className="inline-flex items-center gap-1 rounded-xl bg-white/[0.08] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-200 transition hover:bg-white/15 hover:text-white"
      >
        <Command className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">K</span>
      </motion.button>
    </motion.div>
  );
}
