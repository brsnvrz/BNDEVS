import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function ScrollParallaxRibbon() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const xLeft = useTransform(scrollYProgress, [0, 1], ['8%', '-22%']);
  const xRight = useTransform(scrollYProgress, [0, 1], ['-22%', '8%']);

  return (
    <section
      ref={ref}
      aria-hidden="true"
      className="relative select-none overflow-hidden border-y border-white/10 bg-white/[0.015] py-8 sm:py-10"
    >
      <motion.div
        style={{ x: xLeft }}
        className="whitespace-nowrap text-4xl font-black uppercase tracking-tighter text-white/[0.07] sm:text-6xl md:text-7xl"
      >
        BNDEVS • NEXT-GEN SOFTWARE • ŞANTİYE UYGULAMASI • DIGITAL STUDIO • BNDEVS •
      </motion.div>
      <motion.div
        style={{ x: xRight }}
        className="mt-2 whitespace-nowrap text-4xl font-black uppercase tracking-tighter animate-gradient-text opacity-25 sm:text-6xl md:text-7xl"
      >
        • YÜKSEK PERFORMANS • AKILLI LİSANS • CANLI VİTRİNLER • MODERN MİMARİ •
      </motion.div>
    </section>
  );
}
