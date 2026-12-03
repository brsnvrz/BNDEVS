import React, { useEffect, useRef } from 'react';

function readThemePalette() {
  const styles = getComputedStyle(document.documentElement);
  return [
    styles.getPropertyValue('--a1').trim() || '168, 85, 247',
    styles.getPropertyValue('--a2').trim() || '244, 114, 182',
    styles.getPropertyValue('--a3').trim() || '56, 189, 248',
    styles.getPropertyValue('--a4').trim() || '251, 191, 36',
  ];
}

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

    let palette = readThemePalette();
    const mouse = { x: -9999, y: -9999 };
    const isMobile = width < 768;
    const count = isMobile ? 36 : Math.min(86, Math.floor((width * height) / 17000));

    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      r: Math.random() * 2.1 + 0.7,
      colorIdx: idx % 4,
      pulse: Math.random() * Math.PI * 2,
    }));

    // 3D Warp Stars
    const warpStars = Array.from({ length: isMobile ? 45 : 110 }, (_, idx) => ({
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      z: Math.random() * width,
      colorIdx: idx % 4,
    }));

    const stars = [];

    function spawnShootingStar() {
      if (stars.length >= 4) return;
      stars.push({
        x: Math.random() * width * 0.75 + width * 0.05,
        y: Math.random() * height * 0.4,
        vx: 9 + Math.random() * 5,
        vy: 3.5 + Math.random() * 3,
        len: 95 + Math.random() * 70,
        alpha: 0.95,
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

    let frame = 0;

    function tick() {
      const warpOn = document.documentElement.getAttribute('data-warp') === 'on';
      ctx.clearRect(0, 0, width, height);
      frame++;

      if (frame % 35 === 0) {
        palette = readThemePalette();
      }

      // WARP SPEED 3D STARFIELD MODE
      if (warpOn) {
        const cx = width / 2;
        const cy = height / 2;
        for (let i = 0; i < warpStars.length; i++) {
          const ws = warpStars[i];
          const prevZ = ws.z;
          ws.z -= 22;
          if (ws.z <= 2) {
            ws.x = (Math.random() - 0.5) * width;
            ws.y = (Math.random() - 0.5) * height;
            ws.z = width;
            continue;
          }
          const sx = (ws.x / ws.z) * width + cx;
          const sy = (ws.y / ws.z) * height + cy;
          const px = (ws.x / prevZ) * width + cx;
          const py = (ws.y / prevZ) * height + cy;

          const alpha = Math.min(1, 1 - ws.z / width);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = `rgba(${palette[ws.colorIdx]}, ${alpha * 0.9})`;
          ctx.lineWidth = Math.max(1, (1 - ws.z / width) * 3);
          ctx.stroke();
        }
      }

      if (frame % (warpOn ? 35 : 85) === 0 && Math.random() > 0.2) {
        spawnShootingStar();
      }

      // Shooting stars
      for (let s = stars.length - 1; s >= 0; s--) {
        const st = stars[s];
        st.x += st.vx * (warpOn ? 1.5 : 1);
        st.y += st.vy * (warpOn ? 1.5 : 1);
        st.alpha -= 0.015;

        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * (st.len / 10),
          st.y - st.vy * (st.len / 10)
        );
        grad.addColorStop(0, `rgba(${palette[1]}, ${Math.max(0, st.alpha)})`);
        grad.addColorStop(0.5, `rgba(${palette[0]}, ${Math.max(0, st.alpha * 0.65)})`);
        grad.addColorStop(1, `rgba(${palette[2]}, 0)`);

        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * (st.len / 10), st.y - st.vy * (st.len / 10));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (st.alpha <= 0 || st.x > width + 120 || st.y > height + 120) {
          stars.splice(s, 1);
        }
      }

      // Interactive Constellation Network
      const speedMult = warpOn ? 2.4 : 1;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;
        p.pulse += 0.04;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const mdx = mouse.x - p.x;
        const mdy = mouse.y - p.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 220 && mdist > 1) {
          p.x += (mdx / mdist) * 0.55;
          p.y += (mdy / mdist) * 0.55;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${palette[1]}, ${(1 - mdist / 220) * 0.36})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        const glowRadius = p.r + Math.sin(p.pulse) * 0.55;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, glowRadius), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette[p.colorIdx]}, 0.75)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${palette[0]}, ${(1 - dist / 140) * 0.19})`;
            ctx.lineWidth = 0.8;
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
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
      aria-hidden="true"
    />
  );
}
