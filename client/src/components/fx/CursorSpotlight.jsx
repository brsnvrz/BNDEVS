import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CursorSpotlight() {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);

  const springX = useSpring(x, { stiffness: 150, damping: 24, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 150, damping: 24, mass: 0.35 });

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX - 260);
      y.set(e.clientY - 260);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, [x, y]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed left-0 top-0 z-10 hidden h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(192,132,252,0.14)_0%,rgba(244,114,182,0.08)_38%,rgba(56,189,248,0.04)_60%,transparent_75%)] blur-2xl md:block"
    />
  );
}
