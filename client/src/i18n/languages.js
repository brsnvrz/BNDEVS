export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', locale: 'en-US', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', short: 'TR', locale: 'tr-TR', dir: 'ltr' },
  { code: 'sr', label: 'Српски', short: 'SR', locale: 'sr-RS', dir: 'ltr' },
  { code: 'ru', label: 'Русский', short: 'RU', locale: 'ru-RU', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', short: 'DE', locale: 'de-DE', dir: 'ltr' },
  { code: 'fr', label: 'Français', short: 'FR', locale: 'fr-FR', dir: 'ltr' },
  { code: 'es', label: 'Español', short: 'ES', locale: 'es-ES', dir: 'ltr' },
  { code: 'zh', label: '简体中文', short: 'ZH', locale: 'zh-CN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', locale: 'ar-SA', dir: 'rtl' },
  { code: 'pt', label: 'Português', short: 'PT', locale: 'pt-BR', dir: 'ltr' },
  { code: 'ja', label: '日本語', short: 'JA', locale: 'ja-JP', dir: 'ltr' },
];

export const LANGUAGE_MAP = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.code, l])
);

export const FALLBACK_LANG = 'en';
export const STORAGE_KEY = 'bndevs_lang';

export function detectBrowserLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGE_MAP[saved]) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }

  try {
    const candidates =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : [];

    for (const raw of candidates) {
      if (!raw || typeof raw !== 'string') continue;
      const base = raw.toLowerCase().split(/[-_]/)[0];
      if (LANGUAGE_MAP[base]) {
        return base;
      }
    }
  } catch {
    // ignore navigator errors
  }

  return FALLBACK_LANG;
}
