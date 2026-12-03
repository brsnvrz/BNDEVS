import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Palette, Command, Binary } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function FloatingFxHud() {
  const { warpMode, toggleWarp, matrixMode, toggleMatrix, cycleTheme, themeInfo } = useTheme();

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
        onClick={toggleWarp}
        title="Hiper Hız (Warp Speed) Modu"
        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
          warpMode
            ? 'theme-btn-primary text-white'
            : 'bg-white/[0.06] text-slate-300 hover:bg-white/15 hover:text-white'
        }`}
      >
        <Zap className={`h-3.5 w-3.5 ${warpMode ? 'animate-bounce' : ''}`} />
        <span className="hidden sm:inline">{warpMode ? 'WARP AKTİF' : 'Hiper Hız'}</span>
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={toggleMatrix}
        title="Matrix Yağmuru Aç / Kapat"
        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
          matrixMode
            ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
            : 'bg-white/[0.06] text-slate-400 hover:bg-white/15 hover:text-white'
        }`}
      >
        <Binary className="h-3.5 w-3.5" />
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={cycleTheme}
        title={`Tema: ${themeInfo.name}`}
        className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/15"
      >
        <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${themeInfo.dot}`} />
        <Palette className="h-3.5 w-3.5" />
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => window.dispatchEvent(new Event('bndevs:open-cmd'))}
        title="Komut Merkezi (Ctrl+K)"
        className="inline-flex items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-300 transition hover:bg-white/15 hover:text-white"
      >
        <Command className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">K</span>
      </motion.button>
    </motion.div>
  );
}
