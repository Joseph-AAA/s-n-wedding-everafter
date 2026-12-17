import { unstable_cache } from "next/cache";
import { isLocale, siteLanguages, type SiteLanguageConfig } from "@/i18n/config";
import { createAdminClient, hasAdminAccess } from "@/lib/supabase/admin";

/** Cache tag for a wedding's language settings: saving them calls revalidateTag with it. */
export const languagesTag = (siteId: string) => `languages:${siteId}`;

/** What the couple can change (stored in sites.languages, see supabase/migrations/0006). */
export interface StoredLanguages {
  defaultLocale: SiteLanguageConfig["defaultLocale"];
  followBrowser: boolean;
}

/** Accepts stored settings only if the language is still offered by this wedding. */
export function validLanguages(raw: unknown): StoredLanguages | null {
  if (!raw || typeof raw !== "object") return null;
  const { defaultLocale, followBrowser } = raw as Record<string, unknown>;
  if (!isLocale(defaultLocale, siteLanguages.enabled)) return null;
  return { defaultLocale, followBrowser: followBrowser !== false };
}

async function loadLanguages(siteId: string): Promise<StoredLanguages | null> {
  const { data, error } = await createAdminClient().from("sites").select("languages").eq("id", siteId).maybeSingle();
  if (error) {
    // Also lands here before migration 0006 has been run: the defaults are used.
    console.error("Could not load the language settings:", error.message);
    return null;
  }
  return validLanguages(data?.languages);
}

/**
 * The wedding's language settings: the couple's choice from the dashboard,
 * or the defaults in src/i18n/config.ts until they save one. Cached; saving refreshes it.
 */
export async function getSiteLanguages(siteId: string): Promise<SiteLanguageConfig> {
  if (!hasAdminAccess()) return siteLanguages;
  const stored = await unstable_cache(() => loadLanguages(siteId), ["site-languages", siteId], { tags: [languagesTag(siteId)], revalidate: 3600 })();
  return stored ? { ...siteLanguages, ...stored } : siteLanguages;
}
