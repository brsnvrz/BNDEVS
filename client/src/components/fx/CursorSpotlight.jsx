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
      className="pointer-events-none fixed left-0 top-0 z-10 hidden h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(14,214,242,0.14)_0%,rgba(42,146,234,0.09)_38%,rgba(115,74,229,0.06)_62%,transparent_75%)] blur-2xl md:block"
    />
  );
}
