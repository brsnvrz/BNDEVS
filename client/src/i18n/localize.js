import { translations } from './translations/index.js';
import { FALLBACK_LANG } from './languages.js';

function getDynamicDict(lang) {
  return (translations[lang] || translations[FALLBACK_LANG])?.dynamic || {};
}

export function localizeCategory(category, lang) {
  if (!category) return '';
  const dict = getDynamicDict(lang);
  return dict.categories?.[category] || category;
}

export function localizeBadge(badge, lang) {
  if (!badge) return '';
  const dict = getDynamicDict(lang);
  return dict.badges?.[badge] || badge;
}

export function localizeProduct(product, lang) {
  if (!product) return product;
  const dict = getDynamicDict(lang);
  const bySlug = dict.products?.[product.slug];
  const dbTranslation =
    product.translations && typeof product.translations === 'object'
      ? product.translations[lang]
      : null;

  const merged = {
    ...product,
    name: dbTranslation?.name || bySlug?.name || product.name,
    tagline: dbTranslation?.tagline || bySlug?.tagline || product.tagline,
    description: dbTranslation?.description || bySlug?.description || product.description,
    category:
      dbTranslation?.category ||
      bySlug?.category ||
      localizeCategory(product.category, lang),
    platform: dbTranslation?.platform || bySlug?.platform || product.platform,
    badge:
      dbTranslation?.badge ||
      bySlug?.badge ||
      localizeBadge(product.badge, lang),
    features:
      (Array.isArray(dbTranslation?.features) && dbTranslation.features.length > 0
        ? dbTranslation.features
        : Array.isArray(bySlug?.features) && bySlug.features.length > 0
          ? bySlug.features
          : product.features),
  };

  return merged;
}

export function localizeReference(ref, lang) {
  if (!ref) return ref;
  const dict = getDynamicDict(lang);
  const byUrl = dict.references?.[ref.url];
  const dbTranslation =
    ref.translations && typeof ref.translations === 'object'
      ? ref.translations[lang]
      : null;

  return {
    ...ref,
    badge: dbTranslation?.badge || byUrl?.badge || localizeBadge(ref.badge, lang),
    description: dbTranslation?.description || byUrl?.description || ref.description,
    highlights:
      Array.isArray(dbTranslation?.highlights) && dbTranslation.highlights.length > 0
        ? dbTranslation.highlights
        : Array.isArray(byUrl?.highlights) && byUrl.highlights.length > 0
          ? byUrl.highlights
          : ref.highlights,
  };
}
