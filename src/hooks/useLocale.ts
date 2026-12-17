import { useCallback, useEffect, useState } from 'react';
import {
  UI_STRINGS,
  isConfiguredValue,
  type Locale,
} from '../i18n/translations.ts';
import type { SeoConfig } from '../types/portfolio.ts';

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

function upsertMeta(
  attr: 'name' | 'property',
  key: string,
  content: string | null
): void {
  const selector = `meta[${attr}="${key}"]`;
  const existing = document.querySelector<HTMLMetaElement>(selector);
  if (!content) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('content', content);
  } else {
    const meta = document.createElement('meta');
    meta.setAttribute(attr, key);
    meta.setAttribute('content', content);
    document.head.appendChild(meta);
  }
}

function upsertCanonical(href: string | null): void {
  const existing = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
  } else {
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', href);
    document.head.appendChild(link);
  }
}

export function useLocale(seo?: SeoConfig) {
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

    upsertMeta('name', 'description', ui.metaDescription);
    upsertMeta('property', 'og:title', ui.metaTitle);
    upsertMeta('property', 'og:description', ui.metaDescription);
    upsertMeta('property', 'og:locale', locale === 'ru' ? 'ru_RU' : 'en_US');
    upsertMeta(
      'property',
      'og:locale:alternate',
      locale === 'ru' ? 'en_US' : 'ru_RU'
    );
    upsertMeta('name', 'twitter:title', ui.metaTitle);
    upsertMeta('name', 'twitter:description', ui.metaDescription);

    const hasSiteUrl = isConfiguredValue(seo?.siteUrl, locale);
    const siteUrl = hasSiteUrl ? seo?.siteUrl?.trim() ?? null : null;
    upsertCanonical(siteUrl);
    upsertMeta('property', 'og:url', siteUrl);

    const hasOgImage = isConfiguredValue(seo?.ogImage, locale);
    const ogImage = hasOgImage ? seo?.ogImage?.trim() ?? null : null;
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('name', 'twitter:image', ogImage);
    upsertMeta(
      'name',
      'twitter:card',
      ogImage ? 'summary_large_image' : 'summary'
    );
  }, [locale, seo?.ogImage, seo?.siteUrl]);

  return {
    locale,
    setLocale,
    ui: UI_STRINGS[locale],
  } as const;
}
