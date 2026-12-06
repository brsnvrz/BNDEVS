import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_MAP,
  FALLBACK_LANG,
  STORAGE_KEY,
  detectBrowserLanguage,
} from '../i18n/languages.js';
import { translations } from '../i18n/translations/index.js';

const LanguageContext = createContext(null);

function getByPath(obj, path) {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let cur = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[part];
  }
  return cur;
}

function interpolate(value, vars) {
  if (typeof value !== 'string' || !vars) return value;
  return value.replace(/\{\{(\w+)\}\}/g, (_, k) =>
    vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''
  );
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => detectBrowserLanguage());

  const setLang = useCallback((nextCode) => {
    const normalized = LANGUAGE_MAP[nextCode] ? nextCode : FALLBACK_LANG;
    setLangState(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // ignore
    }
  }, []);

  const langInfo = LANGUAGE_MAP[lang] || LANGUAGE_MAP[FALLBACK_LANG];

  const t = useCallback(
    (key, vars) => {
      const dict = translations[lang] || translations[FALLBACK_LANG];
      let val = getByPath(dict, key);
      if (val === undefined) {
        val = getByPath(translations[FALLBACK_LANG], key);
      }
      if (val === undefined) return key;
      return interpolate(val, vars);
    },
    [lang]
  );

  // Sync <html lang>, <html dir>, <title>, and meta description
  useEffect(() => {
    document.documentElement.lang = langInfo.code;
    document.documentElement.dir = langInfo.dir || 'ltr';

    const title = t('meta.title');
    if (title && title !== 'meta.title') {
      document.title = title;
    }

    const desc = t('meta.description');
    if (desc && desc !== 'meta.description') {
      const metaEl = document.querySelector('meta[name="description"]');
      if (metaEl) metaEl.setAttribute('content', desc);
    }
  }, [langInfo, t]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      langInfo,
      languages: SUPPORTED_LANGUAGES,
      t,
    }),
    [lang, setLang, langInfo, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
