import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

export default function ClickBurst() {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    function handlePointerDown(e) {
      const id = `${Date.now()}-${Math.random()}`;
      const x = e.clientX;
      const y = e.clientY;
      setBursts((prev) => [...prev.slice(-5), { id, x, y }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 750);
    }

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id} style={{ position: 'fixed', left: b.x, top: b.y }}>
            {/* Shockwave Ring 1 */}
            <motion.span
              initial={{ scale: 0.1, opacity: 0.9 }}
              animate={{ scale: 2.8, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.56, ease: 'easeOut' }}
              style={{
                borderColor: 'rgba(var(--a2), 0.85)',
                boxShadow: '0 0 18px rgba(var(--a2), 0.65)',
              }}
              className="absolute -left-5 -top-5 h-10 w-10 rounded-full border-2"
            />
            {/* Shockwave Ring 2 (delayed) */}
            <motion.span
              initial={{ scale: 0.1, opacity: 0.7 }}
              animate={{ scale: 3.6, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.68, delay: 0.06, ease: 'easeOut' }}
              style={{ borderColor: 'rgba(var(--a3), 0.65)' }}
              className="absolute -left-5 -top-5 h-10 w-10 rounded-full border"
            />
            {/* 10 Radial Sparks */}
            {SPARK_ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const dist = idx % 2 === 0 ? 40 : 26;
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 1.2, opacity: 1 }}
                  animate={{
                    x: Math.cos(rad) * dist,
                    y: Math.sin(rad) * dist,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  style={{
                    background: `rgb(var(--a${(idx % 4) + 1}))`,
                    boxShadow: `0 0 8px rgba(var(--a${(idx % 4) + 1}), 0.9)`,
                  }}
                  className="absolute -left-1 -top-1 h-1.5 w-1.5 rounded-full"
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
