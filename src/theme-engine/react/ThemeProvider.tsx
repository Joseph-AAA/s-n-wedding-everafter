"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { applyCssVars, preferenceKey, subscribePreference, writePreference } from "../preference";
import { createPreference, resolveSiteTheme, resolveTheme } from "../resolve";
import type { ResolvedTheme, SiteThemeConfig, ThemeColors, ThemePreference, ThemePreset } from "../types";

interface ThemeContextValue {
  siteId: string;
  presets: readonly ThemePreset[];
  /** The site's published theme (what the couple chose). */
  published: ResolvedTheme;
  /** What is showing now: the visitor's preference, or the published theme. */
  active: ResolvedTheme;
  preference: ThemePreference | null;
  allowPreference: boolean;
  /** Shows a preset for this visitor only. */
  choosePreset: (themeId: string) => void;
  /** Shows custom colours (based on a preset) for this visitor only. */
  applyCustom: (themeId: string, colors: Partial<ThemeColors>) => void;
  /** Returns to the published theme. */
  clearPreference: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/**
 * Applies the active theme to the whole document.
 *
 * The published theme is rendered on the server (see <ThemeHead>), so it is
 * correct on first paint with no hydration mismatch. A visitor preference is
 * read from localStorage only on the client (server snapshot = none) and
 * written as CSS variables on <html>; switching never reloads the page.
 */
export function ThemeProvider({
  siteId,
  presets,
  published: publishedConfig,
  allowPreference = false,
  children,
}: {
  siteId: string;
  presets: readonly ThemePreset[];
  published: SiteThemeConfig;
  allowPreference?: boolean;
  children: ReactNode;
}) {
  const key = preferenceKey(siteId);
  const raw = useSyncExternalStore(
    useCallback((cb: () => void) => subscribePreference(siteId, cb), [siteId]),
    () => (allowPreference ? safeGet(key) : null),
    () => null,
  );
  const preference = useMemo(() => parsePreference(raw), [raw]);
  // False during hydration (server snapshot), true afterwards. Until then the
  // page keeps whatever the server and the boot script already applied.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const published = useMemo(() => resolveSiteTheme(presets, publishedConfig), [presets, publishedConfig]);
  const active = useMemo(
    () => (preference ? resolveTheme(presets, preference.themeId, preference.colors) : published),
    [preference, presets, published],
  );

  // Write (or clear) the visitor's variables on <html>. Without a preference,
  // the server-rendered published theme shows through untouched.
  useEffect(() => {
    if (!hydrated) return;
    const html = document.documentElement;
    applyCssVars(html, preference?.vars ?? null);
    html.setAttribute("data-ea-theme", preference?.themeId ?? publishedConfig.themeId);
  }, [hydrated, preference, publishedConfig.themeId]);

  const value = useMemo<ThemeContextValue>(() => {
    const save = (themeId: string, colors?: Partial<ThemeColors>) => {
      const theme = resolveTheme(presets, themeId, colors);
      const samePublished = !theme.custom && !published.custom && theme.id === published.id;
      writePreference(siteId, samePublished ? null : createPreference(theme, themeId, colors));
    };
    return {
      siteId,
      presets,
      published,
      active,
      preference,
      allowPreference,
      choosePreset: (themeId) => save(themeId),
      applyCustom: (themeId, colors) => save(themeId, colors),
      clearPreference: () => writePreference(siteId, null),
    };
  }, [siteId, presets, published, active, preference, allowPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

const noopSubscribe = () => () => {};

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parsePreference(raw: string | null): ThemePreference | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as ThemePreference;
    return p && p.version === 1 && typeof p.themeId === "string" && p.vars ? p : null;
  } catch {
    return null;
  }
}
