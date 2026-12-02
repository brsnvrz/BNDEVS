import React from 'react';

export default function BrandLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="BNDEVS Logo"
    >
      <defs>
        <linearGradient id="bn-ui-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="bn-ui-accent" x1="16" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="bn-ui-border" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="url(#bn-ui-bg)"
        stroke="url(#bn-ui-border)"
        strokeWidth="2"
      />
      <path d="M18 4H46" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" strokeLinecap="round" />

      <path
        d="M15 19H24.2C27.5 19 29.8 20.9 29.8 24C29.8 26.2 28.5 27.8 26.5 28.5C29 29.1 30.6 31 30.6 33.7C30.6 37.3 27.9 39.6 24 39.6H15V19ZM20 27H23.6C24.8 27 25.6 26.2 25.6 25C25.6 23.8 24.8 23.1 23.6 23.1H20V27ZM20 35.4H24C25.4 35.4 26.3 34.6 26.3 33.3C26.3 32 25.4 31.2 24 31.2H20V35.4Z"
        fill="#f8fafc"
      />

      <path
        d="M34.5 39.6V19H39.1L46.4 31.3V19H50.8V39.6H46.3L38.9 27.1V39.6H34.5Z"
        fill="url(#bn-ui-accent)"
      />

      <rect x="15" y="45" width="35.8" height="2.6" rx="1.3" fill="url(#bn-ui-accent)" fillOpacity="0.85" />
    </svg>
  );
}
