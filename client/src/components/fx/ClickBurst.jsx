import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

export default function ClickBurst() {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    function handlePointerDown(e) {
      const id = `${Date.now()}-${Math.random()}`;
      const x = e.clientX;
      const y = e.clientY;
      setBursts((prev) => [...prev.slice(-4), { id, x, y }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    }

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id} style={{ position: 'fixed', left: b.x, top: b.y }}>
            {/* Expanding Neon Ring */}
            <motion.span
              initial={{ scale: 0.15, opacity: 0.85 }}
              animate={{ scale: 2.3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: 'easeOut' }}
              className="absolute -left-5 -top-5 h-10 w-10 rounded-full border border-fuchsia-400/70 shadow-[0_0_16px_rgba(192,132,252,0.65)]"
            />
            {/* Micro Sparkles */}
            {SPARK_ANGLES.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const dist = 28;
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 0.95 }}
                  animate={{
                    x: Math.cos(rad) * dist,
                    y: Math.sin(rad) * dist,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.48, ease: 'easeOut' }}
                  className="absolute -left-1 -top-1 h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-sky-300"
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
