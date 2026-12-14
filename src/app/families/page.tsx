import type { Metadata } from "next";
import { wedding } from "@/data/wedding";
import { TopNav } from "@/components/invitation/TopNav";
import { Footer } from "@/components/invitation/Footer";
import { FallingPetals } from "@/components/shared/FallingPetals";
import { FamiliesHero } from "@/components/families/FamiliesHero";
import { AboutCouple, FamiliesClosing, FamilyStories, ParentsSection } from "@/components/families/FamilySections";

export const metadata: Metadata = {
  title: `${wedding.familiesPage.title} · ${wedding.couple.groom.name} & ${wedding.couple.bride.name}`,
  description: wedding.familiesPage.subtitle,
  alternates: { canonical: wedding.routes.families },
};

/**
 * /families — Our Beloved Families. Shares the invitation's navigation,
 * music, petals and footer. Content lives in `wedding.familiesPage`; details
 * the couple hasn't supplied yet show a "to be shared soon" line.
 */
export default function FamiliesPage() {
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
