import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from '../BrandLogo.jsx';

export const CURSOR_AGENTS = [
  { name: 'Barış', color: '#22d3ee', text: '#080808' },
  { name: 'Layout', color: '#3b82f6', text: '#ffffff' },
  { name: 'Type', color: '#7e54f1', text: '#ffffff' },
  { name: 'Grid', color: '#38bdf8', text: '#080808' },
  { name: 'UI', color: '#06b6d4', text: '#080808' },
  { name: 'Core', color: '#a855f7', text: '#ffffff' },
  { name: 'Color', color: '#22d3ee', text: '#080808' },
  { name: 'Motion', color: '#6366f1', text: '#ffffff' },
  { name: 'API', color: '#2e60e0', text: '#ffffff' },
  { name: 'Cloud', color: '#2dd4bf', text: '#080808' },
  { name: 'Lisans', color: '#8b5cf6', text: '#ffffff' },
  { name: 'Vector', color: '#38bdf8', text: '#080808' },
  { name: 'Canvas', color: '#22d3ee', text: '#080808' },
  { name: 'Build', color: '#60a5fa', text: '#080808' },
  { name: 'Code', color: '#7e54f1', text: '#ffffff' },
  { name: 'Sync', color: '#3b82f6', text: '#ffffff' },
  { name: 'Native', color: '#22d3ee', text: '#080808' },
  { name: 'Deploy', color: '#34d399', text: '#080808' },
];

export function CursorArrow({ color = '#ffffff', size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
    >
      <path
        d="M2.2 1.8L15.2 7.5L9.4 9.6L7.3 15.4L2.2 1.8Z"
        fill={color}
        stroke="#080808"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SelfBuildIntro({ open, onComplete }) {
  const [phase, setPhase] = useState('orbit'); // orbit -> burst -> done

  useEffect(() => {
    if (!open) return;
    setPhase('orbit');
    const t1 = setTimeout(() => setPhase('burst'), 1250);
    const t2 = setTimeout(() => {
      setPhase('done');
      onComplete?.();
    }, 1750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [open, onComplete]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="bg-dot-canvas fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
        >
          {/* Orbiting ring of 18 multiplayer cursors */}
          <div className="relative flex h-72 w-72 items-center justify-center">
            {CURSOR_AGENTS.map((agent, idx) => {
              const angle = (idx / CURSOR_AGENTS.length) * Math.PI * 2;
              const radius = idx % 2 === 0 ? 106 : 78;
              const startX = Math.cos(angle) * radius;
              const startY = Math.sin(angle) * radius;
              const burstX = Math.cos(angle) * 460;
              const burstY = Math.sin(angle) * 360;

              return (
                <motion.div
                  key={agent.name}
                  initial={{ x: startX * 1.4, y: startY * 1.4, opacity: 0, scale: 0.7 }}
                  animate={
                    phase === 'burst'
                      ? { x: burstX, y: burstY, opacity: 0, scale: 1.1 }
                      : {
                          x: [startX, Math.cos(angle + 0.55) * radius, Math.cos(angle + 1.1) * radius],
                          y: [startY, Math.sin(angle + 0.55) * radius, Math.sin(angle + 1.1) * radius],
                          opacity: 1,
                          scale: 1,
                        }
                  }
                  transition={
                    phase === 'burst'
                      ? { duration: 0.48, ease: [0.16, 1, 0.3, 1] }
                      : { duration: 1.3, ease: 'easeInOut' }
                  }
                  className="pointer-events-none absolute flex items-start gap-0.5"
                >
                  <CursorArrow color="#ffffff" size={14} />
                  {idx % 2 === 0 && (
                    <span
                      style={{ backgroundColor: agent.color, color: agent.text }}
                      className="mt-2.5 rounded px-1.5 py-[1px] font-mono text-[9px] font-bold leading-tight shadow-md"
                    >
                      {agent.name}
                    </span>
                  )}
                </motion.div>
              );
            })}

            {/* Centered BNDEVS Logo Tile */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={
                phase === 'burst'
                  ? { scale: 1.15, opacity: 0 }
                  : { scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.38 }}
              className="relative z-10 flex h-16 w-20 items-center justify-center rounded-xl border border-[#22d3ee]/40 bg-[#111111] px-2.5 shadow-[0_0_45px_rgba(34,211,238,0.18)]"
            >
              <BrandLogo className="h-9 w-auto drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]" />
              <span className="absolute -bottom-6 whitespace-nowrap font-mono text-[10px] tracking-widest text-zinc-500">
                18 CURSORS ASSEMBLING...
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
