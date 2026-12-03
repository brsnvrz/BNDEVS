import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

const MESSAGES = [
  'Merhaba! Ben BN-01, fareni takip ediyorum 👀',
  'Sol alttan Hiper Hız (Warp) modunu denedin mi? ⚡',
  'Ctrl + K ile Komut Merkezini açabilirsin 🚀',
  'Kartları sürükleyip fırlatmayı dene! 🎯',
  'Temayı üstteki paletten anında değiştirebilirsin 🎨',
  'Referanslar sayfasında canlı telefon vitrini var 📱',
];

export default function CyberHumanoid() {
  const containerRef = useRef(null);
  const { warpMode } = useTheme();
  const [minimized, setMinimized] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [waving, setWaving] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(true);

  const eyeX = useMotionValue(0);
  const eyeY = useMotionValue(0);
  const headRot = useMotionValue(0);

  const sEyeX = useSpring(eyeX, { stiffness: 260, damping: 22 });
  const sEyeY = useSpring(eyeY, { stiffness: 260, damping: 22 });
  const sHeadRot = useSpring(headRot, { stiffness: 180, damping: 20 });

  // Natural blinking
  useEffect(() => {
    const interval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 160);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

  // Auto-hide initial bubble after 6s
  useEffect(() => {
    const t = setTimeout(() => setShowBubble(false), 6500);
    return () => clearTimeout(t);
  }, []);

  // React to Warp Mode
  useEffect(() => {
    if (warpMode) {
      setShowBubble(true);
      const t = setTimeout(() => setShowBubble(false), 4000);
      return () => clearTimeout(t);
    }
  }, [warpMode]);

  // Track mouse cursor smoothly
  useEffect(() => {
    function onMouseMove(e) {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.36;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(1, Math.hypot(dx, dy) / 320);

      eyeX.set(Math.cos(angle) * 5.2 * dist);
      eyeY.set(Math.sin(angle) * 3.8 * dist);
      headRot.set(Math.max(-14, Math.min(14, (dx / 420) * 12)));
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [eyeX, eyeY, headRot]);

  function handleClick() {
    setWaving(true);
    setMsgIndex((i) => (i + 1) % MESSAGES.length);
    setShowBubble(true);
    setTimeout(() => setWaving(false), 900);
  }

  if (minimized) {
    return (
      <motion.button
        type="button"
        onClick={() => setMinimized(false)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.92 }}
        title="BN-01 Asistanı Göster"
        className="fixed bottom-16 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-[#0d0820]/90 text-fuchsia-300 shadow-xl backdrop-blur-xl sm:bottom-20 sm:right-5"
      >
        <Sparkles className="h-5 w-5 animate-pulse" />
      </motion.button>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed bottom-16 right-3 z-40 flex flex-col items-end select-none sm:bottom-20 sm:right-5"
    >
      {/* Speech Bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="mb-2 max-w-[210px] rounded-2xl border border-white/15 bg-[#100a24]/92 px-3.5 py-2 text-[11px] font-medium text-slate-100 shadow-2xl backdrop-blur-xl"
          >
            {warpMode ? 'HİPER HIZ AKTİF! Sıkı tutun! ⚡🚀' : MESSAGES[msgIndex]}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Humanoid Container */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setMinimized(true)}
          aria-label="Asistanı gizle"
          className="absolute -right-1 -top-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-slate-950/90 text-slate-400 transition hover:text-white"
        >
          <X className="h-3 w-3" />
        </button>

        <motion.div
          onClick={handleClick}
          animate={{ y: warpMode ? [-7, 7, -7] : [-4, 4, -4] }}
          transition={{ duration: warpMode ? 1.2 : 3.4, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.95 }}
          title="BN-01 — Tıkla!"
          className="relative cursor-pointer"
        >
          {/* Ambient neon halo behind humanoid */}
          <div
            style={{
              background:
                'radial-gradient(circle, rgba(var(--a1), 0.45), rgba(var(--a2), 0.2), transparent 70%)',
            }}
            className="pointer-events-none absolute -inset-3 rounded-full blur-xl"
          />

          <svg
            width="92"
            height="112"
            viewBox="0 0 110 132"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative drop-shadow-[0_14px_24px_rgba(0,0,0,0.7)]"
          >
            <defs>
              <linearGradient id="hum-body" x1="20" y1="55" x2="90" y2="125" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1e1b3a" />
                <stop offset="100%" stopColor="#090717" />
              </linearGradient>
              <linearGradient id="hum-glow" x1="0" y1="0" x2="110" y2="110" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="50%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>

            {/* Hovering thruster glow under torso */}
            <ellipse cx="55" cy="124" rx="22" ry="5" fill="url(#hum-glow)" opacity="0.35" />

            {/* Left Arm */}
            <motion.g
              animate={waving ? { rotate: [0, -42, 16, -34, 0] } : { rotate: [0, 4, 0] }}
              transition={{ duration: waving ? 0.85 : 3, repeat: waving ? 0 : Infinity }}
              style={{ originX: '28px', originY: '76px' }}
            >
              <rect x="14" y="72" width="13" height="32" rx="6.5" fill="url(#hum-body)" stroke="url(#hum-glow)" strokeWidth="1.5" />
              <circle cx="20.5" cy="103" r="4" fill="#38bdf8" />
            </motion.g>

            {/* Right Arm */}
            <motion.g
              animate={{ rotate: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{ originX: '82px', originY: '76px' }}
            >
              <rect x="83" y="72" width="13" height="32" rx="6.5" fill="url(#hum-body)" stroke="url(#hum-glow)" strokeWidth="1.5" />
              <circle cx="89.5" cy="103" r="4" fill="#c084fc" />
            </motion.g>

            {/* Torso */}
            <path
              d="M32 70C32 64.5 36.5 60 42 60H68C73.5 60 78 64.5 78 70V104C78 112 71.5 118 63.5 118H46.5C38.5 118 32 112 32 104V70Z"
              fill="url(#hum-body)"
              stroke="url(#hum-glow)"
              strokeWidth="1.8"
            />

            {/* Chest Energy Core */}
            <motion.circle
              cx="55"
              cy="86"
              r="9"
              fill="url(#hum-glow)"
              animate={{ scale: [0.92, 1.14, 0.92], opacity: [0.75, 1, 0.75] }}
              transition={{ duration: warpMode ? 0.7 : 2.2, repeat: Infinity }}
              style={{ originX: '55px', originY: '86px' }}
            />
            <circle cx="55" cy="86" r="4" fill="#ffffff" />

            {/* Neck */}
            <rect x="48" y="53" width="14" height="9" rx="3" fill="#171330" />

            {/* Head Group (Tracks Mouse Tilt!) */}
            <motion.g
              style={{
                rotate: sHeadRot,
                originX: '55px',
                originY: '42px',
              }}
            >
              {/* Antenna */}
              <line x1="55" y1="12" x2="55" y2="4" stroke="url(#hum-glow)" strokeWidth="2.2" strokeLinecap="round" />
              <motion.circle
                cx="55"
                cy="4"
                r="3.2"
                fill="#f472b6"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />

              {/* Helmet */}
              <rect
                x="24"
                y="12"
                width="62"
                height="44"
                rx="18"
                fill="url(#hum-body)"
                stroke="url(#hum-glow)"
                strokeWidth="2"
              />

              {/* Ear Pods */}
              <rect x="19" y="26" width="5" height="16" rx="2.5" fill="url(#hum-glow)" />
              <rect x="86" y="26" width="5" height="16" rx="2.5" fill="url(#hum-glow)" />

              {/* Dark Glass Visor */}
              <rect x="31" y="20" width="48" height="26" rx="11" fill="#05030d" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />

              {/* Mouse-Tracking Glowing Eyes */}
              <motion.g style={{ x: sEyeX, y: sEyeY }}>
                {blinking ? (
                  <>
                    <line x1="39" y1="33" x2="49" y2="33" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
                    <line x1="61" y1="33" x2="71" y2="33" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <ellipse cx="44" cy="33" rx="5.2" ry={warpMode ? 6.5 : 5.6} fill={warpMode ? '#f472b6' : '#38bdf8'} />
                    <circle cx="45.5" cy="31.5" r="1.8" fill="#ffffff" />

                    <ellipse cx="66" cy="33" rx="5.2" ry={warpMode ? 6.5 : 5.6} fill={warpMode ? '#f472b6' : '#38bdf8'} />
                    <circle cx="67.5" cy="31.5" r="1.8" fill="#ffffff" />
                  </>
                )}
              </motion.g>
            </motion.g>
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
