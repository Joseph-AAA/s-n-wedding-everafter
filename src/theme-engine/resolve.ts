import { contrastRatio, mix, normalizeHex } from "./color";
import {
  THEME_TOKENS,
  type ReadabilityIssue,
  type ResolvedTheme,
  type SiteThemeConfig,
  type ThemeColors,
  type ThemePreference,
  type ThemePreset,
  type ThemeToken,
} from "./types";

/** Prefix of every CSS custom property the engine writes. */
export const CSS_VAR_PREFIX = "--ea";

/**
 * Shades derived from each token, mixed toward white (50–300) or black
 * (600–900). Host stylesheets reference them as e.g. var(--ea-primary-200).
 */
export const SHADE_STEPS = {
  "50": ["#ffffff", 0.85],
  "100": ["#ffffff", 0.7],
  "200": ["#ffffff", 0.5],
  "300": ["#ffffff", 0.25],
  "600": ["#000000", 0.15],
  "700": ["#000000", 0.3],
  "800": ["#000000", 0.5],
  "900": ["#000000", 0.7],
} as const satisfies Record<string, readonly [string, number]>;

export type ShadeStep = keyof typeof SHADE_STEPS;

export function tokenVar(token: ThemeToken, step?: ShadeStep): string {
  return `${CSS_VAR_PREFIX}-${token}${step ? `-${step}` : ""}`;
}

/** Every CSS variable name the engine manages (tokens and their shades). */
export const ALL_CSS_VARS: string[] = THEME_TOKENS.flatMap((t) => [
  tokenVar(t),
  ...(Object.keys(SHADE_STEPS) as ShadeStep[]).map((s) => tokenVar(t, s)),
]);

/** CSS variables for a full colour set: each token plus its shades. */
export function colorsToCssVars(colors: ThemeColors): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const token of THEME_TOKENS) {
    const base = colors[token];
    vars[tokenVar(token)] = base;
    for (const [step, [target, amount]] of Object.entries(SHADE_STEPS)) {
      vars[tokenVar(token, step as ShadeStep)] = mix(base, target, amount);
    }
  }
  return vars;
}

/**
 * The variables to apply for a resolved theme. A baseline theme applies none,
 * so the host stylesheet's own colours show exactly as authored.
 */
export function themeCssVars(theme: ResolvedTheme): Record<string, string> {
  return theme.baseline && !theme.custom ? {} : colorsToCssVars(theme.colors);
}

/** `:root { … }` (or another selector) declaration block for a theme. */
export function themeCssText(theme: ResolvedTheme, selector = ":root"): string {
  const vars = themeCssVars(theme);
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
  return body ? `${selector}{${body}}` : "";
}

/** Keeps only valid hex values for known tokens, normalised to #rrggbb. */
export function sanitizeColors(input: unknown): Partial<ThemeColors> {
  const out: Partial<ThemeColors> = {};
  if (!input || typeof input !== "object") return out;
  for (const token of THEME_TOKENS) {
    const v = (input as Record<string, unknown>)[token];
    const hex = typeof v === "string" ? normalizeHex(v) : null;
    if (hex) out[token] = hex;
  }
  return out;
}

/**
 * Turns a preset id plus optional overrides into final colours. Unknown preset
 * ids fall back to the first preset, so a bad stored value never breaks a site.
 */
export function resolveTheme(
  presets: readonly ThemePreset[],
  themeId: string,
  overrides?: Partial<ThemeColors>,
): ResolvedTheme {
  const preset = presets.find((p) => p.id === themeId) ?? presets[0];
  if (!preset) throw new Error("resolveTheme: no presets supplied");
  const clean = sanitizeColors(overrides);
  const colors = { ...preset.colors, ...clean };
  const custom = THEME_TOKENS.some((t) => colors[t] !== preset.colors[t]);
  return {
    id: custom ? "custom" : preset.id,
    name: custom ? `Custom (from ${preset.name})` : preset.name,
    colors,
    baseline: !!preset.baseline,
    custom,
  };
}

export function resolveSiteTheme(presets: readonly ThemePreset[], config: SiteThemeConfig): ResolvedTheme {
  return resolveTheme(presets, config.themeId, config.colors);
}

/* ── Serialisation (for databases and localStorage) ─────────────────────── */

export function serializeSiteTheme(config: SiteThemeConfig): string {
  return JSON.stringify({ version: 1, ...config, colors: sanitizeColors(config.colors) });
}

/** Parses stored JSON back into a config, dropping anything invalid. */
export function parseSiteTheme(json: string | unknown): SiteThemeConfig | null {
  try {
    const raw = typeof json === "string" ? JSON.parse(json) : json;
    if (!raw || typeof raw !== "object") return null;
    const { siteId, themeId, colors } = raw as Record<string, unknown>;
    if (typeof siteId !== "string" || typeof themeId !== "string") return null;
    const clean = sanitizeColors(colors);
    return { version: 1, siteId, themeId, ...(Object.keys(clean).length ? { colors: clean } : {}) };
  } catch {
    return null;
  }
}

/** Builds a visitor preference, including the variables for first paint. */
export function createPreference(theme: ResolvedTheme, themeId: string, overrides?: Partial<ThemeColors>): ThemePreference {
  const vars = themeCssVars(theme);
  return {
    version: 1,
    themeId,
    ...(theme.custom ? { colors: sanitizeColors(overrides) } : {}),
    // A baseline preference must clear a non-baseline published theme:
    // `initial` makes var(--x, fallback) use its fallback again.
    vars: Object.keys(vars).length ? vars : Object.fromEntries(ALL_CSS_VARS.map((k) => [k, "initial"])),
  };
}

/* ── Readability ─────────────────────────────────────────────────────────── */

export interface ReadabilityCheck {
  pair: [ThemeToken, ThemeToken];
  label: string;
  /** Recommended minimum contrast ratio (4.5 body text, 3 large text/icons). */
  min: number;
}

/** Default checks; a host app can pass its own list. */
export const DEFAULT_READABILITY_CHECKS: ReadabilityCheck[] = [
  { pair: ["foreground", "background"], label: "Body text on the page background", min: 4.5 },
  { pair: ["foreground", "card"], label: "Body text on cards", min: 4.5 },
  { pair: ["heading", "background"], label: "Headings on the page background", min: 3 },
  { pair: ["heading", "card"], label: "Headings on cards", min: 3 },
  { pair: ["card", "button"], label: "Button text on buttons", min: 4.5 },
  { pair: ["primary", "background"], label: "Icons and accents on the page background", min: 3 },
];

/**
 * Contrast problems for a colour set. Below `min` → "notice"; below a much
 * lower bar (3 for text, 2 for large text/icons) → "warning".
 */
export function checkReadability(colors: ThemeColors, checks = DEFAULT_READABILITY_CHECKS): ReadabilityIssue[] {
  const issues: ReadabilityIssue[] = [];
  for (const { pair, label, min } of checks) {
    const ratio = contrastRatio(colors[pair[0]], colors[pair[1]]);
    if (ratio >= min) continue;
    const hard = min >= 4.5 ? 3 : 2;
    issues.push({ level: ratio < hard ? "warning" : "notice", pair, label, ratio: Math.round(ratio * 100) / 100, recommended: min });
  }
  return issues;
}
