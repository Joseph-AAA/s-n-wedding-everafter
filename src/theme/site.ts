import type { SiteThemeConfig } from "@/theme-engine";

/**
 * This website's published theme — the couple's choice. Later this record
 * will come from the database (one row per wedding), e.g.
 *   { siteId: "sn-wedding", themeId: "earthy-elegance", colors: { primary: "#…" } }
 * and every wedding keeps its own, independent theme.
 */
export const siteTheme: SiteThemeConfig = {
  version: 1,
  siteId: "sn-wedding",
  themeId: "romantic-luxury",
};

/**
 * Whether a visitor may preview another theme in their own browser. This
 * never changes the published theme for anyone else.
 */
export const allowThemePreference = true;

/**
 * The floating theme switcher is a testing tool: shown in development, or in
 * a production build made with NEXT_PUBLIC_THEME_SWITCHER=1. The /theme-studio
 * page always has the switcher and editor.
 */
export const showFloatingThemeSwitcher =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_THEME_SWITCHER === "1";
