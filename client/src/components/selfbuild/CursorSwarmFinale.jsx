import React, { useEffect, useRef } from 'react';

const CURSOR_COUNT = 1100;

/**
 * 1,100 crisp mini pointer cursors that lock sharply into readable typography
 * ("BNDEVS" <-> "KEŞFET") with clean letter spacing and subtle mouse repulsion.
 */
export default function CursorSwarmFinale({ words = ['BNDEVS', 'KEŞFET'] }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const wordsKey = words.join('|');

  useEffect(() => {
    const wordList = wordsKey.split('|').filter(Boolean);
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || wordList.length === 0) return;

    const ctx = canvas.getContext('2d');
    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d');

    let width = container.clientWidth || 900;
    let height = Math.max(210, Math.min(290, Math.round(width * 0.27)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 900;
      height = Math.max(200, Math.min(290, Math.round(width * 0.27)));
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

      const chars = Array.from(word);
      const fontSize = Math.min(height * 0.72, (width * 0.84) / Math.max(chars.length * 0.72, 3.6));
      const letterGap = fontSize * 0.16;

      offCtx.fillStyle = '#ffffff';
      offCtx.textAlign = 'left';
      offCtx.textBaseline = 'middle';
      // Anton is a 400-weight display face; avoid synthetic 900 distortion
      offCtx.font = `400 ${Math.round(fontSize)}px "Anton", "Impact", "Arial Black", sans-serif`;

      const widths = chars.map((ch) => offCtx.measureText(ch).width);
      const totalWidth = widths.reduce((a, b) => a + b, 0) + letterGap * Math.max(0, chars.length - 1);

      let cursorX = (width - totalWidth) / 2;
      const centerY = height / 2 + fontSize * 0.04;

      for (let i = 0; i < chars.length; i++) {
        offCtx.fillText(chars[i], cursorX, centerY);
        cursorX += widths[i] + letterGap;
      }

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const candidates = [];
      const step = width < 520 ? 4 : 5;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha > 150) {
            candidates.push({ x, y });
          }
        }
      }

      if (candidates.length === 0) {
        return Array.from({ length: CURSOR_COUNT }, () => ({
          x: width / 2,
          y: height / 2,
        }));
      }

      const targets = [];
      for (let i = 0; i < CURSOR_COUNT; i++) {
        const idx = Math.floor((i / CURSOR_COUNT) * candidates.length);
        const pt = candidates[idx % candidates.length];
        targets.push({ x: pt.x, y: pt.y });
      }
      return targets;
    };

    const particles = Array.from({ length: CURSOR_COUNT }, (_, idx) => {
      const r = idx % 10;
      const color = r === 0 ? '#22d3ee' : r === 1 ? '#7e54f1' : '#ffffff';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        tx: width / 2,
        ty: height / 2,
        lerp: 0.11 + (idx % 5) * 0.015,
        scale: 0.52 + (idx % 3) * 0.06,
        color,
      };
    });

    let wordIndex = 0;
    let disperseTimer = null;

    const assignWord = (idx) => {
      const pts = sampleWordPoints(wordList[idx % wordList.length]);
      for (let i = 0; i < particles.length; i++) {
        particles[i].tx = pts[i].x;
        particles[i].ty = pts[i].y;
      }
    };

    const assignDisperse = () => {
      for (let i = 0; i < particles.length; i++) {
        const angle = (i / particles.length) * Math.PI * 2 + Math.random() * 0.4;
        const r = Math.min(width, height) * (0.25 + Math.random() * 0.45);
        particles[i].tx = width / 2 + Math.cos(angle) * r * 1.4;
        particles[i].ty = height / 2 + Math.sin(angle) * r * 0.7;
      }
    };

    // Immediately sample initial word, then re-sample once webfont finishes loading
    assignWord(0);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => assignWord(wordIndex));
    }

    const cycleInterval = setInterval(() => {
      assignDisperse();
      disperseTimer = setTimeout(() => {
        wordIndex = (wordIndex + 1) % wordList.length;
        assignWord(wordIndex);
      }, 480);
    }, 4800);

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
    const drawCursor = (x, y, s, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 9.2);
      ctx.lineTo(2.7, 7);
      ctx.lineTo(4.7, 10.4);
      ctx.lineTo(6.1, 9.6);
      ctx.lineTo(4.2, 6.2);
      ctx.lineTo(7.4, 5.9);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(8, 8, 8, 0.82)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Crisp direct lerp into target position (zero overshoot)
        p.x += (p.tx - p.x) * p.lerp;
        p.y += (p.ty - p.y) * p.lerp;

        // Subtle local mouse repulsion
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 3600 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const push = (60 - dist) * 0.25;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }

        drawCursor(p.x, p.y, p.scale, p.color);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(cycleInterval);
      if (disperseTimer) clearTimeout(disperseTimer);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [wordsKey]);

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-4xl select-none">
      <canvas ref={canvasRef} className="block w-full cursor-crosshair" />
    </div>
  );
}
