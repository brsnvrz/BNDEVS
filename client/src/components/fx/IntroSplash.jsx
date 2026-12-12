import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from '../BrandLogo.jsx';

export default function IntroSplash() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('bndevs_intro_seen');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem('bndevs_intro_seen', '1');
    } catch {
      // ignore
    }
    const timer = setTimeout(() => setShow(false), 1150);
    return () => clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06040f]"
        >
          {/* Expanding Aurora Ring */}
          <motion.div
            initial={{ scale: 0.4, opacity: 0.8 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ duration: 1.05, ease: 'easeOut' }}
            className="pointer-events-none absolute h-36 w-36 rounded-full border-2 border-fuchsia-400/60 shadow-[0_0_60px_rgba(192,132,252,0.7)]"
          />

          <motion.div
            initial={{ scale: 0.7, opacity: 0, rotate: -14 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="relative"
          >
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-violet-500/40 via-fuchsia-500/35 to-sky-400/40 blur-2xl" />
            <BrandLogo className="relative h-20 w-auto drop-shadow-[0_0_24px_rgba(56,189,248,0.5)]" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.4 }}
            className="mt-5 text-center"
          >
            <span className="text-2xl font-extrabold tracking-widest text-white">
              BN<span className="animate-gradient-text">DEVS</span>
            </span>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.32, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-2.5 h-[2px] w-32 origin-left rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
