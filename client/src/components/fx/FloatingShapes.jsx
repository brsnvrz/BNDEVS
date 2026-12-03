import React from 'react';
import { motion } from 'framer-motion';

export default function FloatingShapes() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden" aria-hidden="true">
      {/* Rotating Neon Wireframe Cube (Top Left) */}
      <motion.div
        animate={{ rotate: 360, y: [-14, 14, -14], x: [-8, 8, -8] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        style={{ borderColor: 'rgba(var(--a1), 0.25)' }}
        className="absolute left-[6%] top-[18%] hidden h-16 w-16 rounded-2xl border lg:block"
      />

      {/* Spinning Diamond Prism (Right Mid) */}
      <motion.div
        animate={{ rotate: -360, y: [18, -18, 18] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        style={{ borderColor: 'rgba(var(--a2), 0.28)' }}
        className="absolute right-[7%] top-[42%] hidden h-14 w-14 rotate-45 rounded-lg border border-dashed lg:block"
      />

      {/* Pulsing Floating Ring (Bottom Left) */}
      <motion.div
        animate={{ scale: [0.9, 1.18, 0.9], rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        style={{ borderColor: 'rgba(var(--a3), 0.24)' }}
        className="absolute bottom-[22%] left-[9%] hidden h-20 w-20 rounded-full border-2 border-dotted lg:block"
      />

      {/* Glowing Orbiting Crosshair (Top Right) */}
      <motion.div
        animate={{ rotate: 360, scale: [0.85, 1.15, 0.85] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        className="absolute right-[14%] top-[16%] hidden h-10 w-10 items-center justify-center opacity-35 lg:flex"
      >
        <span style={{ background: 'rgb(var(--a4))' }} className="absolute h-full w-[1.5px]" />
        <span style={{ background: 'rgb(var(--a4))' }} className="absolute h-[1.5px] w-full" />
      </motion.div>
    </div>
  );
}
