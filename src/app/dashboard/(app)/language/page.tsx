import { requireMember } from "@/lib/dashboard/auth";
import { getSiteLanguages } from "@/lib/languages/data";
import { LanguageManager } from "@/components/dashboard/LanguageManager";

export default async function LanguagePage() {
  const member = await requireMember();
  const languages = await getSiteLanguages(member.siteId);
  return <LanguageManager enabled={languages.enabled} defaultLocale={languages.defaultLocale} followBrowser={languages.followBrowser !== false} />;
}
