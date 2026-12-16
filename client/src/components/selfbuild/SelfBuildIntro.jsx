import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const CURSOR_AGENTS = [
  { name: 'Barış', color: '#facc15', text: '#080808' },
  { name: 'Layout', color: '#3b82f6', text: '#ffffff' },
  { name: 'Type', color: '#22c55e', text: '#080808' },
  { name: 'Grid', color: '#ef4444', text: '#ffffff' },
  { name: 'UI', color: '#06b6d4', text: '#080808' },
  { name: 'Core', color: '#a855f7', text: '#ffffff' },
  { name: 'Color', color: '#facc15', text: '#080808' },
  { name: 'Motion', color: '#f97316', text: '#080808' },
  { name: 'API', color: '#3b82f6', text: '#ffffff' },
  { name: 'Cloud', color: '#10b981', text: '#080808' },
  { name: 'Lisans', color: '#ec4899', text: '#ffffff' },
  { name: 'Vector', color: '#eab308', text: '#080808' },
  { name: 'Canvas', color: '#38bdf8', text: '#080808' },
  { name: 'Build', color: '#4ade80', text: '#080808' },
  { name: 'Code', color: '#fb7185', text: '#080808' },
  { name: 'Sync', color: '#60a5fa', text: '#080808' },
  { name: 'Native', color: '#facc15', text: '#080808' },
  { name: 'Deploy', color: '#2dd4bf', text: '#080808' },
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

export default function SelfBuildIntro({ open, onComplete, monogram = 'BN' }) {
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
              const radius = idx % 2 === 0 ? 102 : 76;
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

            {/* Centered BN Monogram Tile */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={
                phase === 'burst'
                  ? { scale: 1.15, opacity: 0 }
                  : { scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.38 }}
              className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-[#141414] shadow-[0_0_40px_rgba(250,204,21,0.12)]"
            >
              <span className="font-display text-xl tracking-wider text-white">{monogram}</span>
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
