import React, { createContext, useContext, useEffect, useState } from 'react';

export const THEMES = {
  nebula: {
    id: 'nebula',
    name: 'Royal Nebula',
    dot: 'from-violet-400 via-fuchsia-400 to-amber-300',
  },
  emerald: {
    id: 'emerald',
    name: 'Cyber Emerald',
    dot: 'from-emerald-400 via-teal-300 to-cyan-400',
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Gold',
    dot: 'from-rose-400 via-amber-400 to-fuchsia-400',
  },
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('bndevs_theme');
      return THEMES[saved] ? saved : 'nebula';
    } catch {
      return 'nebula';
    }
  });
  const [warpMode, setWarpMode] = useState(false);
  const [matrixMode, setMatrixMode] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('bndevs_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-warp', warpMode ? 'on' : 'off');
  }, [warpMode]);

  function cycleTheme() {
    const order = ['nebula', 'emerald', 'crimson'];
    setTheme((curr) => order[(order.indexOf(curr) + 1) % order.length]);
  }

  function toggleWarp() {
    setWarpMode((v) => !v);
  }

  function toggleMatrix() {
    setMatrixMode((v) => !v);
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        cycleTheme,
        themeInfo: THEMES[theme],
        warpMode,
        setWarpMode,
        toggleWarp,
        matrixMode,
        setMatrixMode,
        toggleMatrix,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
