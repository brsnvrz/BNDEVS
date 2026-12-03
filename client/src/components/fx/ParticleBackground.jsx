import React, { useEffect, useRef } from 'react';

export default function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -9999, y: -9999 };
    const isMobile = width < 768;
    const count = isMobile ? 28 : Math.min(68, Math.floor((width * height) / 22000));

    const palette = ['192, 132, 252', '244, 114, 182', '56, 189, 248'];

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.52,
      vy: (Math.random() - 0.5) * 0.52,
      r: Math.random() * 2 + 0.8,
      hue: palette[Math.floor(Math.random() * palette.length)],
      pulse: Math.random() * Math.PI * 2,
    }));

    const stars = [];

    function spawnShootingStar() {
      if (stars.length >= 2) return;
      stars.push({
        x: Math.random() * width * 0.8 + width * 0.1,
        y: Math.random() * height * 0.35,
        vx: 7 + Math.random() * 4,
        vy: 3.5 + Math.random() * 2.5,
        len: 75 + Math.random() * 55,
        alpha: 0.9,
      });
    }

    function onResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function onMouseMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function onMouseLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    let frameCount = 0;

    function tick() {
      ctx.clearRect(0, 0, width, height);
      frameCount++;

      if (frameCount % 160 === 0 && Math.random() > 0.35) {
        spawnShootingStar();
      }

      // Shooting stars
      for (let s = stars.length - 1; s >= 0; s--) {
        const st = stars[s];
        st.x += st.vx;
        st.y += st.vy;
        st.alpha -= 0.015;

        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * (st.len / 10),
          st.y - st.vy * (st.len / 10)
        );
        grad.addColorStop(0, `rgba(244, 114, 182, ${Math.max(0, st.alpha)})`);
        grad.addColorStop(0.5, `rgba(192, 132, 252, ${Math.max(0, st.alpha * 0.6)})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * (st.len / 10), st.y - st.vy * (st.len / 10));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (st.alpha <= 0 || st.x > width + 100 || st.y > height + 100) {
          stars.splice(s, 1);
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.03;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const mdx = mouse.x - p.x;
        const mdy = mouse.y - p.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 200 && mdist > 1) {
          p.x += (mdx / mdist) * 0.42;
          p.y += (mdy / mdist) * 0.42;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(244, 114, 182, ${(1 - mdist / 200) * 0.28})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        const glowRadius = p.r + Math.sin(p.pulse) * 0.45;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, glowRadius), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, 0.65)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - dist / 135) * 0.16})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
      aria-hidden="true"
    />
  );
}
