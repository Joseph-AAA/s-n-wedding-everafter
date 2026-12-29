"use client";

import { createContext, useCallback, useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DASHBOARD_PATH, dashboardKey, detectLocale, isLocale, languageCatalog, matchTable, preferenceKey, sharedKey, type LocaleCode, type SiteLanguageConfig } from "./config";
import { translate, translateList, type TKey, type TListKey, type TValues } from "./translate";

export interface LanguageContextValue {
  locale: LocaleCode;
  /** Languages this wedding offers, in selector order. */
  enabled: LocaleCode[];
  /** Switch language instantly and remember the choice. */
  setLocale: (locale: LocaleCode) => void;
  t: (key: TKey, values?: TValues) => string;
  tList: (key: TListKey, values?: TValues) => string[];
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Attribute the <head> boot script sets to hide text until the chosen language renders. */
export const PENDING_ATTR = "data-ea-i18n-pending";
const CHANGE_EVENT = "everafter:language";

/** The saved choice under `key`: the website's, or the dashboard's own (until one is made there, the old shared one). */
function readSaved(siteId: string, key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? (key === dashboardKey(siteId) ? window.localStorage.getItem(sharedKey(siteId)) : null);
  } catch {
    return null; // storage unavailable (private mode)
  }
}

/** The language to show on this device, recomputed only when something changes. */
const cache = new Map<string, LocaleCode>();
function currentLocale(config: SiteLanguageConfig, key: string): LocaleCode {
  const hit = cache.get(key);
  if (hit && isLocale(hit, config.enabled)) return hit;
  const nav = navigator.languages?.length ? navigator.languages : [navigator.language];
  const picked = detectLocale(config.enabled, config.defaultLocale, matchTable, readSaved(config.siteId, key), nav, config.followBrowser !== false);
  const locale = isLocale(picked, config.enabled) ? picked : config.defaultLocale;
  cache.set(key, locale);
  return locale;
}

/**
 * Provides the guest's language to every component.
 *
 * Server render and hydration always use the wedding's default language
 * (the server cannot know the guest's), then React switches to the detected
 * language right after hydration — useSyncExternalStore does this without a
 * hydration mismatch. The <head> boot script hides the page for that moment
 * when a different language is coming, so guests never see a flash.
 */
export function LanguageProvider({ config, children }: { config: SiteLanguageConfig; children: ReactNode }) {
  const { siteId } = config;
  const key = usePathname()?.startsWith(DASHBOARD_PATH) ? dashboardKey(siteId) : preferenceKey(siteId);

  const subscribe = useCallback(
    (notify: () => void) => {
      const onStorage = (e: StorageEvent) => {
        if (e.key !== key) return;
        cache.delete(key);
        notify();
      };
      const onLocal = (e: Event) => (e as CustomEvent).detail === key && notify();
      // A guest who changes browser language mid-visit (and never chose one here) follows it.
      const onLanguageChange = () => {
        cache.delete(key);
        notify();
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener(CHANGE_EVENT, onLocal);
      window.addEventListener("languagechange", onLanguageChange);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(CHANGE_EVENT, onLocal);
        window.removeEventListener("languagechange", onLanguageChange);
      };
    },
    [key],
  );

  const locale = useSyncExternalStore(
    subscribe,
    () => currentLocale(config, key),
    () => config.defaultLocale,
  );

  const setLocale = useCallback(
    (next: LocaleCode) => {
      if (!isLocale(next, config.enabled)) return;
      try {
        window.localStorage.setItem(key, next);
      } catch {
        /* the choice lasts for this page only */
      }
      cache.set(key, next);
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
    },
    [config.enabled, key],
  );

  // Keep <html lang> in step (screen readers, fonts, hyphenation) and reveal the
  // page once the chosen language has rendered — before the browser paints.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const pending = html.getAttribute(PENDING_ATTR);
    if (pending && pending !== locale) return; // still the hydration pass; the guest's language renders next
    const lang = languageCatalog[locale].htmlLang;
    if (html.lang !== lang) html.lang = lang;
    html.setAttribute("data-ea-lang", locale);
    html.removeAttribute(PENDING_ATTR);
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      enabled: config.enabled,
      setLocale,
      t: (key, values) => translate(locale, key, values),
      tList: (key, values) => translateList(locale, key, values),
    }),
    [locale, config.enabled, setLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
