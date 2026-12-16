import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { coupleShortNames, wedding } from "@/data/wedding";
import { translate } from "@/i18n/translate";
import { TopNav } from "@/components/invitation/TopNav";
import { Footer } from "@/components/invitation/Footer";
import { FallingPetals } from "@/components/shared/FallingPetals";
import { FamiliesHero } from "@/components/families/FamiliesHero";
import { AboutCouple, FamiliesClosing, FamilyStories, ParentsSection } from "@/components/families/FamilySections";

export const metadata: Metadata = {
  // Metadata is rendered on the server, before the guest's language is known: English.
  title: `${translate("en", "families.title")} · ${coupleShortNames}`,
  description: translate("en", "families.subtitle"),
  alternates: { canonical: wedding.routes.families },
};

/**
 * /families — Our Beloved Families. Shares the invitation's navigation,
 * music, petals and footer. Wording: families.* translations; the couple's details: `wedding.familiesPage`; details
 * the couple hasn't supplied yet show a "to be shared soon" line.
 */
export default function FamiliesPage() {
  // Switched off in `wedding.show.families`: the page is kept but not served.
  if (!wedding.show.families) notFound();
  return (
    <div
      className="relative min-h-screen overflow-x-clip"
      style={{
        background:
          "radial-gradient(ellipse 80% 40% at 50% 40%, rgba(255,250,244,.9), transparent 70%), linear-gradient(180deg, var(--ea-background,#f7e6dc) 0%, var(--ea-background-300,#fbefe7) 30%, var(--ea-background,#f8e6de) 60%, var(--ea-background,#f4dcd3) 100%)",
      }}
    >
      <FallingPetals density={0.6} />
      <TopNav page="families" />
      <main>
        <FamiliesHero />
        <ParentsSection />
        <FamilyStories />
        <AboutCouple />
        <FamiliesClosing />
      </main>
      <Footer />
    </div>
  );
}
