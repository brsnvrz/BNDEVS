import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function FloatingScrollTop() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    function onScroll() {
      const top = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((top / docHeight) * 100)) : 0;
      setPercent(pct);
      setVisible(top > 240);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label={t('hud.scrollTopAria')}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ scale: 1.12, y: -3 }}
          whileTap={{ scale: 0.94 }}
          className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#090616]/90 text-white shadow-[0_8px_28px_rgba(168,85,247,0.45)] backdrop-blur-xl sm:right-5"
        >
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 46 46">
            <circle
              cx="23"
              cy="23"
              r={radius}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="2.5"
              fill="none"
            />
            <circle
              cx="23"
              cy="23"
              r={radius}
              stroke="rgb(var(--a2))"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              fill="none"
            />
          </svg>
          <span className="relative flex flex-col items-center leading-none">
            <ArrowUp className="h-3.5 w-3.5" />
            <span className="mt-0.5 font-mono text-[8px] text-fuchsia-300">{percent}%</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
