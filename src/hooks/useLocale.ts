import { useCallback, useEffect, useState } from 'react';
import { UI_STRINGS, type Locale } from '../i18n/translations.ts';

export const LOCALE_STORAGE_KEY = 'bayastan-portfolio-locale';

export function resolveStoredLocale(raw: string | null | undefined): Locale {
  return raw === 'ru' ? 'ru' : 'en';
}

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    return resolveStoredLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return 'en';
  }
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota / privacy-mode errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    const ui = UI_STRINGS[locale];
    document.title = ui.metaTitle;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', ui.metaDescription);
    }
  }, [locale]);

  return {
    locale,
    setLocale,
    ui: UI_STRINGS[locale],
  } as const;
}
