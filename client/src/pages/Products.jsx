import React, { useEffect, useMemo, useState } from 'react';
import { Search, Layers, AlertTriangle } from 'lucide-react';
import { api } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { localizeProduct } from '../i18n/localize.js';
import ProductCard from '../components/ProductCard.jsx';
import { PageTransition, Reveal } from '../components/fx/MotionPrimitives.jsx';

export default function Products() {
  const { lang, t } = useLanguage();
  const [rawProducts, setRawProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    api
      .getProducts()
      .then((data) => setRawProducts(data.products || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setCategory('ALL');
  }, [lang]);

  const products = useMemo(
    () => rawProducts.map((p) => localizeProduct(p, lang)),
    [rawProducts, lang]
  );

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === 'ALL' || p.category === category;
      const textOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.tagline || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [products, search, category]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#734ae5]/35 bg-[#2e60e0]/15 px-3 py-1 text-xs font-semibold text-[#60a5fa]">
            <Layers className="h-3.5 w-3.5" />
            {t('products.eyebrow')}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t('products.title')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{t('products.desc')}</p>
        </Reveal>

        {/* Filter Bar */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('products.searchPlaceholder')}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#7e54f1] focus:outline-none"
            />
          </div>

          {categories.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    category === cat
                      ? 'theme-btn-primary text-white'
                      : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {cat === 'ALL' ? t('products.allCategories') : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
              />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product, idx) => (
              <Reveal key={product.id} delay={idx * 0.08}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : !error ? (
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center text-sm text-slate-400">
            {t('products.empty')}
          </div>
        ) : null}
      </div>
    </PageTransition>
  );
}
