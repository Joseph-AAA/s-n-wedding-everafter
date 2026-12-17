import type { Metadata } from "next";
import { ThemeStudio } from "@/components/theme/ThemeStudio";

export const metadata: Metadata = {
  title: "Theme Studio · Crown & Seal Studio",
  description: "Preview and customise the invitation's colour theme.",
  robots: { index: false, follow: false },
};

/**
 * Theme testing page: switch presets, build a custom colour theme and see it
 * live. Not linked from the invitation's navigation. Choices apply to this
 * browser only and never change the published theme.
 */
export default function ThemeStudioPage() {
  return <ThemeStudio />;
}
