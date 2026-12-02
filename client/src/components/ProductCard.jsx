import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Layers } from 'lucide-react';
import { TiltSpotlightCard } from './fx/MotionPrimitives.jsx';

export default function ProductCard({ product }) {
  const features = Array.isArray(product.features) ? product.features.slice(0, 3) : [];
  const isAvailable = Boolean(product.installer_available);

  return (
    <TiltSpotlightCard className="group h-full rounded-2xl border border-slate-800/90 bg-slate-900/70 p-6 backdrop-blur-md transition-colors duration-300 hover:border-cyan-500/50 hover:shadow-2xl hover:shadow-cyan-500/10">
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              {product.category || 'Masaüstü Yazılım'}
            </span>
            {product.badge && (
              <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300 ring-1 ring-inset ring-cyan-500/30">
                {product.badge}
              </span>
            )}
          </div>

          <h3 className="mt-4 text-xl font-bold tracking-tight text-white transition group-hover:text-cyan-300">
            {product.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{product.tagline}</p>

          {features.length > 0 && (
            <ul className="mt-5 space-y-2">
              {features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 border-t border-slate-800/80 pt-5">
          <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-slate-500" />
              {product.platform || 'Windows (64-bit)'}
            </span>
            <span className="font-mono text-slate-400">v{product.version || '1.0.0'}</span>
          </div>

          <Link
            to={`/urunler/${product.slug}`}
            className="shimmer-btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-cyan-500 group-hover:text-slate-950"
          >
            {isAvailable ? 'İncele & İndir' : 'Detayları Gör'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </TiltSpotlightCard>
  );
}
