import { ALL_CSS_VARS } from "./resolve";
import type { ThemePreference } from "./types";

/**
 * A visitor's temporary theme choice, kept in localStorage under a key scoped
 * to one site — so choices on one wedding site never leak into another.
 */
export function preferenceKey(siteId: string): string {
  return `everafter:theme-preference:${siteId}`;
}

const CHANGE_EVENT = "everafter:theme-preference";

export function readPreference(siteId: string): ThemePreference | null {
  try {
    const raw = window.localStorage.getItem(preferenceKey(siteId));
    if (!raw) return null;
    const p = JSON.parse(raw) as ThemePreference;
    return p && p.version === 1 && typeof p.themeId === "string" && p.vars && typeof p.vars === "object" ? p : null;
  } catch {
    return null;
  }
}

export function writePreference(siteId: string, pref: ThemePreference | null): void {
  try {
    if (pref) window.localStorage.setItem(preferenceKey(siteId), JSON.stringify(pref));
    else window.localStorage.removeItem(preferenceKey(siteId));
  } catch {
    /* storage unavailable (private mode): the choice lasts for this page only */
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: siteId }));
}

export function subscribePreference(siteId: string, onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => e.key === preferenceKey(siteId) && onChange();
  const onLocal = (e: Event) => (e as CustomEvent).detail === siteId && onChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onLocal);
  };
}

/** Writes variables onto an element (usually <html>), replacing earlier ones. */
export function applyCssVars(el: HTMLElement, vars: Record<string, string> | null): void {
  for (const name of ALL_CSS_VARS) el.style.removeProperty(name);
  if (vars) for (const [name, value] of Object.entries(vars)) el.style.setProperty(name, value);
}

/**
 * Inline script for <head> that applies a stored preference before the first
 * paint, so a returning visitor never sees the wrong theme flash. Kept tiny
 * and self-contained; it only reads the pre-computed `vars`.
 */
export function preferenceBootScript(siteId: string): string {
  const key = JSON.stringify(preferenceKey(siteId));
  return `try{var p=JSON.parse(localStorage.getItem(${key})||"null");if(p&&p.version===1&&p.vars){var s=document.documentElement.style;for(var k in p.vars)if(k.indexOf("--ea-")===0)s.setProperty(k,p.vars[k]);document.documentElement.setAttribute("data-ea-theme",p.themeId)}}catch(e){}`;
}
