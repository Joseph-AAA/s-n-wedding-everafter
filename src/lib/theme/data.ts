import { unstable_cache } from "next/cache";
import { parseSiteTheme, type SiteThemeConfig } from "@/theme-engine";
import { themePresets } from "@/theme/presets";
import { siteTheme } from "@/theme/site";
import { createAdminClient, hasAdminAccess } from "@/lib/supabase/admin";

/** Cache tag for a site's published theme: publishing calls revalidateTag with it. */
export const themeTag = (siteId: string) => `theme:${siteId}`;

/** Accepts a stored theme only if its preset still exists. */
export function validTheme(raw: unknown, siteId: string): SiteThemeConfig | null {
  const parsed = parseSiteTheme(raw && typeof raw === "object" ? { ...(raw as object), siteId } : raw);
  return parsed && themePresets.some((p) => p.id === parsed.themeId) ? parsed : null;
}

async function loadTheme(siteId: string): Promise<SiteThemeConfig | null> {
  const { data, error } = await createAdminClient().from("sites").select("theme").eq("id", siteId).maybeSingle();
  if (error) {
    console.error("Could not load the site theme:", error.message);
    return null;
  }
  return validTheme(data?.theme, siteId);
}

/**
 * The theme guests see: the couple's published choice, or the default in
 * src/theme/site.ts until they publish one. Cached; publishing refreshes it.
 */
export async function getPublishedTheme(siteId: string): Promise<SiteThemeConfig> {
  if (!hasAdminAccess()) return siteTheme;
  const stored = await unstable_cache(() => loadTheme(siteId), ["site-theme", siteId], { tags: [themeTag(siteId)], revalidate: 3600 })();
  return stored ?? siteTheme;
}
