import React from 'react';

export default function BrandLogo({ className = 'h-9 w-auto' }) {
  return (
    <img
      src="/logo.png"
      alt="BNDEVS Logo"
      draggable={false}
      className={`select-none object-contain ${className}`}
    />
  );
}
