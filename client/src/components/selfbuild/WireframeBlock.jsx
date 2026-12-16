import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

/**
 * Wraps any UI block so it assembles itself with a Figma blue selection bounding box,
 * corner resize handles, dimension badge, and builder tag before settling into crisp UI.
 */
export function WireframeBlock({
  children,
  delay = 0,
  wireDuration = 680,
  label = 'Frame',
  builder = 'UI',
  builderColor = '#3b82f6',
  className = '',
  buildKey = 0,
  scrollTrigger = true,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.12 });
  const [stage, setStage] = useState('idle'); // idle -> wire -> fill -> done
  const [dims, setDims] = useState('');

  const shouldStart = scrollTrigger ? inView : true;

  useEffect(() => {
    setStage('idle');
  }, [buildKey]);

  useEffect(() => {
    if (!shouldStart) return;

    const measure = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setDims(`${Math.round(rect.width)} × ${Math.round(rect.height)}`);
        }
      }
    };

    const t1 = setTimeout(() => {
      measure();
      setStage('wire');
    }, delay);

    const t2 = setTimeout(() => {
      setStage('fill');
    }, delay + Math.round(wireDuration * 0.45));

    const t3 = setTimeout(() => {
      setStage('done');
    }, delay + wireDuration);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [shouldStart, delay, wireDuration, buildKey]);

  const showWire = stage === 'wire' || stage === 'fill';
  const showContent = stage === 'fill' || stage === 'done';

  return (
    <div
      ref={ref}
      data-build-target={label}
      className={`relative ${className}`}
    >
      {/* Content */}
      <div
        className="transition-all duration-300"
        style={{
          opacity: showContent ? 1 : 0.04,
          filter: stage === 'fill' ? 'blur(0px)' : showContent ? 'none' : 'blur(2px)',
          transform: showContent ? 'translateY(0)' : 'translateY(4px)',
        }}
      >
        {children}
      </div>

      {/* Figma Blue Selection Wireframe Overlay */}
      {showWire && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[2px] z-30 border-[1.5px] border-[#3b82f6] bg-[#3b82f6]/[0.06] transition-opacity duration-200"
        >
          {/* 4 Corner Resize Handles */}
          <span className="figma-handle -left-[4px] -top-[4px]" />
          <span className="figma-handle -right-[4px] -top-[4px]" />
          <span className="figma-handle -bottom-[4px] -left-[4px]" />
          <span className="figma-handle -bottom-[4px] -right-[4px]" />

          {/* Top-left Frame label */}
          <span className="absolute -top-5 left-0 flex items-center gap-1 whitespace-nowrap font-mono text-[10px] font-semibold text-[#60a5fa]">
            <span>{label}</span>
            <span
              style={{ backgroundColor: builderColor }}
              className="rounded px-1 py-[0.5px] text-[9px] font-bold text-black"
            >
              {builder}
            </span>
          </span>

          {/* Bottom-center Figma Dimensions Pill */}
          {dims && (
            <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#3b82f6] px-1.5 py-[1px] font-mono text-[9px] font-semibold text-white shadow">
              {dims}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Live-typing headline/copy component with a blinking Figma text-tool caret.
 */
export function TypedText({
  text = '',
  delay = 0,
  speed = 24,
  className = '',
  buildKey = 0,
}) {
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    setCount(0);
    setTyping(false);

    let intervalId;
    const timeoutId = setTimeout(() => {
      setTyping(true);
      let current = 0;
      intervalId = setInterval(() => {
        current += 1;
        setCount(current);
        if (current >= text.length) {
          clearInterval(intervalId);
          setTyping(false);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, delay, speed, buildKey]);

  const shown = text.slice(0, count);

  return (
    <span className={className}>
      {shown}
      {typing && (
        <span className="animate-caret ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-[#facc15]" />
      )}
    </span>
  );
}
