import type { Metadata } from "next";
import { wedding } from "@/data/wedding";

// Private, per-user pages: always rendered on request, never cached.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Couple Dashboard · ${wedding.studio.name}`,
  robots: { index: false, follow: false },
};

/**
 * The couple's private dashboard. Its text follows the same language choice as
 * the website (globe button), so it is in the couple's language on their device.
 */
export default function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,var(--ea-background-200,#fbf3ec),var(--ea-background,#f3e6d6))] font-body text-cocoa">
      {children}
    </div>
  );
}
