import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Layers } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { localizeProduct } from '../i18n/localize.js';
import { TiltSpotlightCard } from './fx/MotionPrimitives.jsx';

export default function ProductCard({ product: rawProduct }) {
  const { lang, t } = useLanguage();
  const product = localizeProduct(rawProduct, lang);
  const features = Array.isArray(product.features) ? product.features.slice(0, 3) : [];
  const isAvailable = Boolean(product.installer_available);

  return (
    <TiltSpotlightCard className="group h-full rounded-2xl p-6 shadow-xl shadow-blue-950/40">
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2e60e0]/35 bg-blue-950/60 px-3 py-1 text-xs font-medium text-blue-200">
              <Layers className="h-3.5 w-3.5 text-[#7e54f1]" />
              {product.category || t('products.defaultCategory')}
            </span>
            {product.badge && (
              <span className="rounded-full bg-gradient-to-r from-[#2e60e0]/25 to-[#734ae5]/30 px-3 py-1 text-xs font-semibold text-blue-200 ring-1 ring-inset ring-[#7e54f1]/40">
                {product.badge}
              </span>
            )}
          </div>

          <h3 className="mt-4 text-xl font-bold tracking-tight text-white transition group-hover:text-[#60a5fa]">
            {product.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300/80">{product.tagline}</p>

          {features.length > 0 && (
            <ul className="mt-5 space-y-2">
              {features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-200/85">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7e54f1]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 border-t border-violet-500/15 pt-5">
          <div className="mb-4 flex items-center justify-between text-xs text-violet-300/70">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-violet-400" />
              {product.platform || t('products.defaultPlatform')}
            </span>
            <span className="font-mono text-violet-300/70">v{product.version || '1.0.0'}</span>
          </div>

          <Link
            to={`/urunler/${product.slug}`}
            className="shimmer-btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-blue-950/70 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-[#2e60e0]/40 transition group-hover:bg-gradient-to-r group-hover:from-[#23adee] group-hover:via-[#2e60e0] group-hover:to-[#734ae5] group-hover:ring-transparent"
          >
            {isAvailable ? t('products.inspectAndDownload') : t('products.viewDetails')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </TiltSpotlightCard>
  );
}
