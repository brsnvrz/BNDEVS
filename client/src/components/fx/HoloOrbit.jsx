import React from 'react';
import { motion } from 'framer-motion';
import BrandLogo from '../BrandLogo.jsx';

export default function HoloOrbit() {
  return (
    <div className="relative mx-auto flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60">
      {/* Ambient pulsing core glow */}
      <motion.div
        animate={{ scale: [1, 1.22, 1], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          background:
            'radial-gradient(circle, rgba(var(--a1), 0.45), rgba(var(--a2), 0.2), transparent 70%)',
        }}
        className="pointer-events-none absolute inset-0 rounded-full blur-2xl"
      />

      {/* Outer Ring 1 */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        style={{ borderColor: 'rgba(var(--a1), 0.4)' }}
        className="absolute inset-1 rounded-full border border-dashed"
      >
        <span
          style={{
            background: 'rgb(var(--a2))',
            boxShadow: '0 0 14px rgba(var(--a2), 0.95)',
          }}
          className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
        />
      </motion.div>

      {/* Mid Ring 2 (Counter-rotating) */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        style={{ borderColor: 'rgba(var(--a2), 0.45)' }}
        className="absolute inset-7 rounded-full border"
      >
        <span
          style={{
            background: 'rgb(var(--a3))',
            boxShadow: '0 0 14px rgba(var(--a3), 0.95)',
          }}
          className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full"
        />
      </motion.div>

      {/* Inner Ring 3 */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
        style={{ borderColor: 'rgba(var(--a4), 0.45)' }}
        className="absolute inset-14 rounded-full border border-dotted"
      >
        <span
          style={{
            background: 'rgb(var(--a4))',
            boxShadow: '0 0 12px rgba(var(--a4), 0.95)',
          }}
          className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      </motion.div>

      {/* Center floating BrandLogo */}
      <motion.div
        animate={{ y: [-4, 4, -4], rotate: [-2, 2, -2] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 p-2 drop-shadow-[0_0_24px_rgba(115,74,229,0.5)]"
      >
        <BrandLogo className="h-14 w-auto sm:h-16" />
      </motion.div>
    </div>
  );
}
