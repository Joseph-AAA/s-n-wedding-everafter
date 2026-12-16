import { requireMember } from "@/lib/dashboard/auth";
import { getPublishedTheme } from "@/lib/theme/data";
import { ThemeManager } from "@/components/dashboard/ThemeManager";

export default async function ThemePage() {
  const member = await requireMember();
  const published = await getPublishedTheme(member.siteId);
  return <ThemeManager publishedThemeId={published.themeId} publishedColors={published.colors} />;
}
