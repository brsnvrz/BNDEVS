import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const TRAIL_COUNT = 8;

export default function CursorTrail() {
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const ringX = useMotionValue(-100);
  const ringY = useMotionValue(-100);
  const sx = useSpring(ringX, { stiffness: 320, damping: 24, mass: 0.2 });
  const sy = useSpring(ringY, { stiffness: 320, damping: 24, mass: 0.2 });

  const dotsRef = useRef([]);
  const posRef = useRef(Array.from({ length: TRAIL_COUNT }, () => ({ x: -100, y: -100 })));
  const targetRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    function onMove(e) {
      setVisible(true);
      targetRef.current = { x: e.clientX, y: e.clientY };
      ringX.set(e.clientX);
      ringY.set(e.clientY);

      const el = e.target;
      const interactive = Boolean(
        el && el.closest && el.closest('a, button, input, select, textarea, [role="button"]')
      );
      setHovering(interactive);
    }

    function onLeave() {
      setVisible(false);
    }

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    let raf;
    function animateTrail() {
      const pts = posRef.current;
      pts[0].x += (targetRef.current.x - pts[0].x) * 0.42;
      pts[0].y += (targetRef.current.y - pts[0].y) * 0.42;

      for (let i = 1; i < TRAIL_COUNT; i++) {
        pts[i].x += (pts[i - 1].x - pts[i].x) * 0.36;
        pts[i].y += (pts[i - 1].y - pts[i].y) * 0.36;
      }

      for (let i = 0; i < TRAIL_COUNT; i++) {
        const node = dotsRef.current[i];
        if (node) {
          node.style.transform = `translate3d(${pts[i].x - 3}px, ${pts[i].y - 3}px, 0) scale(${
            1 - i / (TRAIL_COUNT + 1)
          })`;
        }
      }

      raf = requestAnimationFrame(animateTrail);
    }
    raf = requestAnimationFrame(animateTrail);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [ringX, ringY]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] hidden md:block" aria-hidden="true">
      {/* Comet trail dots */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            dotsRef.current[i] = el;
          }}
          style={{
            opacity: (1 - i / TRAIL_COUNT) * 0.55,
            background: `rgb(var(--a${(i % 3) + 1}))`,
            boxShadow: `0 0 10px rgba(var(--a${(i % 3) + 1}), 0.8)`,
          }}
          className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full will-change-transform"
        />
      ))}

      {/* Magnetic outer ring */}
      <motion.div
        style={{
          x: sx,
          y: sy,
          translateX: '-50%',
          translateY: '-50%',
          borderColor: hovering ? 'rgba(var(--a2), 0.9)' : 'rgba(var(--a1), 0.55)',
          boxShadow: hovering
            ? '0 0 24px rgba(var(--a2), 0.45)'
            : '0 0 12px rgba(var(--a1), 0.25)',
        }}
        animate={{
          width: hovering ? 46 : 26,
          height: hovering ? 46 : 26,
          backgroundColor: hovering ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0)',
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="fixed left-0 top-0 rounded-full border-[1.5px] backdrop-blur-[1px]"
      />
    </div>
  );
}
