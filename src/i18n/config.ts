/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  LANGUAGES — the studio catalogue and this wedding's language settings.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  `languageCatalog` is the studio-wide list of languages the site can speak
 *  (future: managed in the Studio Admin dashboard). `siteLanguages` is this
 *  wedding's choice (future: one database row per wedding, edited in the
 *  Couple dashboard). Nothing else needs to change when those come from a
 *  database — pass the loaded values to <LanguageHead> and <LanguageProvider>.
 *
 *  To add a language: add it to `LocaleCode` and `languageCatalog`, create
 *  translations/<code>.json (any missing key falls back to English), register
 *  it in translations/index.ts, then enable it in `siteLanguages`.
 */

export type LocaleCode = "en" | "my" | "zh" | "ms";

export interface LanguageInfo {
  code: LocaleCode;
  /** The language's own name, shown in the selector. */
  nativeName: string;
  /** English name (for admin screens and accessible labels). */
  englishName: string;
  /** Compact label for narrow screens. */
  shortName: string;
  /** BCP 47 tag for <html lang> and Intl date/number formatting. */
  htmlLang: string;
  /**
   * Browser language prefixes that select this language (matched against
   * navigator.languages, e.g. "zh-TW" → "zh", "ms-MY" → "ms").
   */
  matches: string[];
}

export const languageCatalog: Record<LocaleCode, LanguageInfo> = {
  en: { code: "en", nativeName: "English", englishName: "English", shortName: "EN", htmlLang: "en", matches: ["en"] },
  my: { code: "my", nativeName: "မြန်မာ", englishName: "Burmese", shortName: "မြန်မာ", htmlLang: "my", matches: ["my"] },
  // Simplified Chinese; Traditional-Chinese browsers (zh-TW, zh-HK) are also served this until a "zh-Hant" file exists.
  zh: { code: "zh", nativeName: "中文", englishName: "Chinese (Simplified)", shortName: "中文", htmlLang: "zh-Hans", matches: ["zh"] },
  // "id" (Indonesian) is deliberately not matched: close, but not the same language.
  ms: { code: "ms", nativeName: "Bahasa Melayu", englishName: "Malay", shortName: "BM", htmlLang: "ms", matches: ["ms"] },
};

export interface SiteLanguageConfig {
  /** Scopes the saved preference to one wedding site. */
  siteId: string;
  /** Languages guests can choose, in selector order. */
  enabled: LocaleCode[];
  /** Used when neither a saved choice nor the browser matches. Must be enabled. */
  defaultLocale: LocaleCode;
  /**
   * Whether a first-time guest gets their phone's language when the site has it.
   * Off: everyone starts in `defaultLocale` until they pick another. Default on.
   */
  followBrowser?: boolean;
}

/** This wedding's languages. The couple's dashboard choice (sites.languages) overrides defaultLocale and followBrowser. */
export const siteLanguages: SiteLanguageConfig = {
  siteId: "sn-wedding",
  enabled: ["en", "my", "zh", "ms"],
  defaultLocale: "en",
};

/** English is the source language: every key exists in en.json. */
export const SOURCE_LOCALE: LocaleCode = "en";

export const preferenceKey = (siteId: string) => `everafter:language:${siteId}:site`;

/**
 * Until 2026-12-29 the website and the dashboard shared this key, so a language chosen in the dashboard
 * also changed the invitation. The website no longer reads it; the dashboard still does, as its starting point.
 */
export const sharedKey = (siteId: string) => `everafter:language:${siteId}`;

/**
 * The dashboard remembers its own language, so a couple who reads the dashboard in English
 * still sees their invitation the way guests do.
 */
export const dashboardKey = (siteId: string) => `${sharedKey(siteId)}:dashboard`;
export const DASHBOARD_PATH = "/dashboard";

/**
 * Picks the language to show. Order: the guest's saved choice (if still
 * enabled) → the first browser language that matches an enabled one (unless
 * the couple turned that off) → the wedding's default.
 *
 * Self-contained on purpose (no outer references): its source is also
 * inlined into the <head> boot script, so the choice is made before paint.
 */
export function detectLocale(
  enabled: string[],
  defaultLocale: string,
  matchTable: Record<string, string[]>,
  saved: string | null,
  browserLanguages: readonly string[],
  followBrowser: boolean,
): string {
  if (saved && enabled.indexOf(saved) !== -1) return saved;
  for (let i = 0; followBrowser && i < browserLanguages.length; i++) {
    const tag = String(browserLanguages[i] || "").toLowerCase();
    for (let j = 0; j < enabled.length; j++) {
      const prefixes = matchTable[enabled[j]] || [enabled[j]];
      for (let k = 0; k < prefixes.length; k++) {
        const p = prefixes[k].toLowerCase();
        if (tag === p || tag.indexOf(p + "-") === 0) return enabled[j];
      }
    }
  }
  return enabled.indexOf(defaultLocale) !== -1 ? defaultLocale : enabled[0] || "en";
}

export const matchTable: Record<string, string[]> = Object.fromEntries(
  Object.values(languageCatalog).map((l) => [l.code, l.matches]),
);

export function isLocale(value: unknown, enabled: readonly LocaleCode[]): value is LocaleCode {
  return typeof value === "string" && (enabled as readonly string[]).includes(value);
}
