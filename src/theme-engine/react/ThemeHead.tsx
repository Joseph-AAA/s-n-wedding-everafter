import { preferenceBootScript } from "../preference";
import { resolveSiteTheme, themeCssText } from "../resolve";
import type { SiteThemeConfig, ThemePreset } from "../types";

/**
 * Server-rendered theme for <head>: the site's published theme as CSS
 * variables, plus (optionally) a tiny script that applies a visitor's saved
 * preference before first paint. Works in any React server or client tree.
 */
export function ThemeHead({
  siteId,
  presets,
  published,
  allowPreference = false,
}: {
  siteId: string;
  presets: readonly ThemePreset[];
  published: SiteThemeConfig;
  allowPreference?: boolean;
}) {
  const css = themeCssText(resolveSiteTheme(presets, published));
  return (
    <>
      {css && <style id="ea-site-theme" dangerouslySetInnerHTML={{ __html: css }} />}
      {allowPreference && <script id="ea-theme-boot" dangerouslySetInnerHTML={{ __html: preferenceBootScript(siteId) }} />}
    </>
  );
}
