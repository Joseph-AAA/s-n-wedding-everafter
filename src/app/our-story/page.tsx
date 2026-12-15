import type { Metadata } from "next";
import { coupleShortNames, wedding } from "@/data/wedding";
import { translate } from "@/i18n/translate";
import { TopNav } from "@/components/invitation/TopNav";
import { Footer } from "@/components/invitation/Footer";
import { FallingPetals } from "@/components/shared/FallingPetals";
import { StoryHero } from "@/components/story/StoryHero";
import { StoryClosing, StoryIntro, StoryTimeline } from "@/components/story/StorySections";

export const metadata: Metadata = {
  // Server-rendered before the guest's language is known: English.
  title: `${translate("en", "story.title")} · ${coupleShortNames}`,
  description: `The journey of ${coupleShortNames}.`,
  alternates: { canonical: wedding.routes.story },
};

/**
 * /our-story — the couple's journey as a timeline. Shares the invitation's
 * navigation, music, petals and footer. Content lives in `wedding.storyPage`.
 */
export default function OurStoryPage() {
  return (
    <div
      className="relative min-h-screen overflow-x-clip"
      style={{
        background:
          "radial-gradient(ellipse 80% 40% at 50% 40%, rgba(255,250,244,.9), transparent 70%), linear-gradient(180deg, var(--ea-background,#f7e6dc) 0%, var(--ea-background-300,#fbefe7) 30%, var(--ea-background,#f8e6de) 60%, var(--ea-background,#f4dcd3) 100%)",
      }}
    >
      <FallingPetals density={0.6} />
      <TopNav page="story" />
      <main>
        <StoryHero />
        <StoryIntro />
        <StoryTimeline />
        <StoryClosing />
      </main>
      <Footer />
    </div>
  );
}
