import React, { useEffect, useRef } from 'react';
import { CURSOR_AGENTS, CursorArrow } from './SelfBuildIntro.jsx';

/**
 * 18 live multiplayer Figma-style cursors that dart across visible
 * `[data-build-target]` elements while the page is building, then gently fade away.
 */
export default function MultiplayerCursors({ active, buildKey }) {
  const nodesRef = useRef([]);
  const stateRef = useRef([]);

  useEffect(() => {
    if (!active) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Initialize 18 cursor positions scattered around viewport
    stateRef.current = CURSOR_AGENTS.map((_, i) => {
      const angle = (i / CURSOR_AGENTS.length) * Math.PI * 2;
      return {
        x: w / 2 + Math.cos(angle) * 260,
        y: h / 2 + Math.sin(angle) * 180,
        tx: w * (0.1 + Math.random() * 0.8),
        ty: h * (0.12 + Math.random() * 0.72),
        speed: 0.065 + (i % 5) * 0.015,
        nextRetarget: performance.now() + 250 + (i * 95),
      };
    });

    const pickTarget = (index) => {
      const targets = Array.from(document.querySelectorAll('[data-build-target]')).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 10 && rect.bottom > 40 && rect.top < window.innerHeight - 40;
      });

      if (targets.length > 0) {
        const el = targets[(index + Math.floor(Math.random() * targets.length)) % targets.length];
        const r = el.getBoundingClientRect();
        return {
          x: r.left + Math.random() * r.width,
          y: r.top + Math.random() * r.height,
        };
      }
      return {
        x: window.innerWidth * (0.12 + Math.random() * 0.76),
        y: window.innerHeight * (0.14 + Math.random() * 0.72),
      };
    };

    let rafId;
    const startTime = performance.now();
    const ACTIVE_DURATION = 5200; // ms of intense building before fading out

    const tick = (now) => {
      const elapsed = now - startTime;
      const opacity =
        elapsed < 350
          ? elapsed / 350
          : elapsed > ACTIVE_DURATION - 900
            ? Math.max(0, (ACTIVE_DURATION - elapsed) / 900)
            : 1;

      for (let i = 0; i < stateRef.current.length; i++) {
        const c = stateRef.current[i];
        if (now >= c.nextRetarget) {
          const next = pickTarget(i);
          c.tx = next.x;
          c.ty = next.y;
          c.nextRetarget = now + 520 + Math.random() * 750;
        }
        c.x += (c.tx - c.x) * c.speed;
        c.y += (c.ty - c.y) * c.speed;

        const node = nodesRef.current[i];
        if (node) {
          node.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`;
          node.style.opacity = opacity.toFixed(3);
        }
      }

      if (elapsed < ACTIVE_DURATION) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, buildKey]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {CURSOR_AGENTS.map((agent, idx) => (
        <div
          key={`${buildKey}-${agent.name}`}
          ref={(el) => {
            nodesRef.current[idx] = el;
          }}
          style={{ opacity: 0, willChange: 'transform, opacity' }}
          className="absolute left-0 top-0 flex items-start gap-0.5"
        >
          <CursorArrow color="#ffffff" size={14} />
          <span
            style={{ backgroundColor: agent.color, color: agent.text }}
            className="mt-2.5 rounded px-1.5 py-[1px] font-mono text-[9px] font-bold leading-tight shadow-md"
          >
            {agent.name}
          </span>
        </div>
      ))}
    </div>
  );
}
