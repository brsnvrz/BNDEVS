import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function MatrixRain() {
  const canvasRef = useRef(null);
  const { matrixMode } = useTheme();

  useEffect(() => {
    if (!matrixMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const fontSize = 14;
    let cols = Math.floor(width / fontSize);
    let drops = Array.from({ length: cols }, () => Math.random() * -40);
    const glyphs = '01BNDEVS<>/{}[]#$%*+=∑∆Ω';

    function onResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      cols = Math.floor(width / fontSize);
      drops = Array.from({ length: cols }, () => Math.random() * -40);
    }

    window.addEventListener('resize', onResize);

    let tickCount = 0;
    function draw() {
      tickCount++;
      if (tickCount % 2 === 0) {
        ctx.fillStyle = 'rgba(4, 2, 11, 0.14)';
        ctx.fillRect(0, 0, width, height);

        const styles = getComputedStyle(document.documentElement);
        const a1 = styles.getPropertyValue('--a1').trim() || '168, 85, 247';
        const a3 = styles.getPropertyValue('--a3').trim() || '56, 189, 248';

        ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

        for (let i = 0; i < drops.length; i++) {
          const text = glyphs[Math.floor(Math.random() * glyphs.length)];
          ctx.fillStyle = i % 3 === 0 ? `rgba(${a3}, 0.55)` : `rgba(${a1}, 0.42)`;
          ctx.fillText(text, i * fontSize, drops[i] * fontSize);

          if (drops[i] * fontSize > height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i] += 0.85;
        }
      }
      animId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [matrixMode]);

  if (!matrixMode) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] opacity-40"
    />
  );
}
