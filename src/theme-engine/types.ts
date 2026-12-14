/**
 * EverAfter theme engine — shared types.
 *
 * Everything here is plain, JSON-serializable data so a theme can be stored
 * in a database row (e.g. Supabase `jsonb`) and sent between server and client.
 * Nothing in this folder knows about a particular wedding or website.
 */

/** The semantic colour tokens every theme defines. */
export const THEME_TOKENS = [
  "background",
  "foreground",
  "heading",
  "primary",
  "secondary",
  "accent",
  "card",
  "border",
  "button",
  "decoration",
] as const;

export type ThemeToken = (typeof THEME_TOKENS)[number];

/** A complete set of semantic colours, as #rrggbb hex strings. */
export type ThemeColors = Record<ThemeToken, string>;

/**
 * A named theme preset (e.g. "Romantic Luxury").
 *
 * `baseline: true` marks the preset that matches the host stylesheet's own
 * built-in colours. Applying it clears every override, so the original design
 * renders exactly as authored (including hand-tuned gradients and artwork that
 * the derived shades only approximate). At most one preset should be baseline.
 */
export interface ThemePreset {
  id: string;
  name: string;
  description?: string;
  colors: ThemeColors;
  baseline?: boolean;
}

/**
 * The theme a site publishes — what a couple chooses for their wedding.
 * Stored per site, so changing one site's theme never affects another.
 *
 * `colors` holds optional per-token overrides on top of the preset; any
 * override turns the result into a custom theme.
 */
export interface SiteThemeConfig {
  /** Stable id of the site (one wedding = one site). */
  siteId: string;
  /** Preset the theme starts from. */
  themeId: string;
  colors?: Partial<ThemeColors>;
  /** Schema version, for future migrations of stored JSON. */
  version?: 1;
}

/**
 * A visitor's own, temporary choice (kept in their browser only). It never
 * changes the published theme and is ignored unless the site allows it.
 */
export interface ThemePreference {
  version: 1;
  themeId: string;
  colors?: Partial<ThemeColors>;
  /** Pre-computed CSS variables, so the page can apply them before first paint. */
  vars: Record<string, string>;
}

/** A theme ready to apply: final colours plus whether it is the baseline. */
export interface ResolvedTheme {
  id: string;
  name: string;
  colors: ThemeColors;
  baseline: boolean;
  /** True when the colours differ from the preset (a custom theme). */
  custom: boolean;
}

export interface ReadabilityIssue {
  /** "warning" = hard to read; "notice" = below the recommended level. */
  level: "warning" | "notice";
  pair: [ThemeToken, ThemeToken];
  label: string;
  ratio: number;
  recommended: number;
}
