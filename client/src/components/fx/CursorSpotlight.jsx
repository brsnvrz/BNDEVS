import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CursorSpotlight() {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);

  const springX = useSpring(x, { stiffness: 140, damping: 24, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 140, damping: 24, mass: 0.4 });

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX - 240);
      y.set(e.clientY - 240);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, [x, y]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed left-0 top-0 z-10 hidden h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.11)_0%,rgba(59,130,246,0.05)_40%,transparent_72%)] blur-2xl md:block"
    />
  );
}
