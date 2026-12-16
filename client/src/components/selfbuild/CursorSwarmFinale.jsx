import React, { useEffect, useRef } from 'react';

const CURSOR_COUNT = 760;

/**
 * 760 crisp white pointer cursors that swarm into giant typography formations
 * (e.g. "BNDEVS" -> disperse -> "KEŞFET"), with interactive mouse repulsion.
 */
export default function CursorSwarmFinale({ words = ['BNDEVS', 'KEŞFET'] }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d');

    let width = container.clientWidth || 900;
    let height = Math.max(210, Math.min(310, Math.round(width * 0.28)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 900;
      height = Math.max(200, Math.min(310, Math.round(width * 0.28)));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sampleWordPoints = (word) => {
      offscreen.width = width;
      offscreen.height = height;
      offCtx.clearRect(0, 0, width, height);

      const fontSize = Math.min(height * 0.82, (width / Math.max(word.length, 4)) * 1.48);
      offCtx.fillStyle = '#ffffff';
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.font = `900 ${Math.round(fontSize)}px "Anton", "Impact", "Arial Black", sans-serif`;
      offCtx.fillText(word, width / 2, height / 2 + fontSize * 0.04);

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const candidates = [];
      const step = width < 520 ? 5 : 6;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha > 140) {
            candidates.push({ x, y });
          }
        }
      }

      if (candidates.length === 0) {
        return Array.from({ length: CURSOR_COUNT }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
        }));
      }

      // Shuffle and pick CURSOR_COUNT targets evenly
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }

      const targets = [];
      for (let i = 0; i < CURSOR_COUNT; i++) {
        const pt = candidates[i % candidates.length];
        targets.push({
          x: pt.x + (Math.random() - 0.5) * 2.4,
          y: pt.y + (Math.random() - 0.5) * 2.4,
        });
      }
      return targets;
    };

    const particles = Array.from({ length: CURSOR_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      tx: width / 2,
      ty: height / 2,
      ease: 0.045 + Math.random() * 0.045,
      scale: 0.72 + Math.random() * 0.35,
      isYellow: Math.random() < 0.07,
    }));

    let wordIndex = 0;
    let dispersed = false;

    const assignWord = (idx) => {
      const pts = sampleWordPoints(words[idx % words.length]);
      for (let i = 0; i < particles.length; i++) {
        particles[i].tx = pts[i].x;
        particles[i].ty = pts[i].y;
      }
    };

    const assignDisperse = () => {
      for (let i = 0; i < particles.length; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.min(width, height) * (0.2 + Math.random() * 0.55);
        particles[i].tx = width / 2 + Math.cos(angle) * r * 1.45;
        particles[i].ty = height / 2 + Math.sin(angle) * r * 0.75;
      }
    };

    // Wait briefly for Anton font to load if supported
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => assignWord(0));
    } else {
      assignWord(0);
    }

    const cycleInterval = setInterval(() => {
      if (!dispersed) {
        dispersed = true;
        assignDisperse();
        setTimeout(() => {
          wordIndex = (wordIndex + 1) % words.length;
          dispersed = false;
          assignWord(wordIndex);
        }, 900);
      }
    }, 3600);

    const mouse = { x: -9999, y: -9999 };
    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const onResize = () => {
      resize();
      assignWord(wordIndex);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const drawCursor = (x, y, s, yellow) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(2.6, 6.8);
      ctx.lineTo(4.6, 10.2);
      ctx.lineTo(6.1, 9.4);
      ctx.lineTo(4.2, 6);
      ctx.lineTo(7.4, 5.7);
      ctx.closePath();
      ctx.fillStyle = yellow ? '#facc15' : '#ffffff';
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Spring towards target
        p.vx += (p.tx - p.x) * p.ease;
        p.vy += (p.ty - p.y) * p.ease;

        // Mouse repulsion
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 4900 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (70 - dist) * 0.18;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;

        drawCursor(p.x, p.y, p.scale, p.isYellow);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(cycleInterval);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [words]);

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-4xl select-none">
      <canvas ref={canvasRef} className="block w-full cursor-crosshair" />
    </div>
  );
}
