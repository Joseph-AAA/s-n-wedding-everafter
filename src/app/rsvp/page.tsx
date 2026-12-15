import type { Metadata } from "next";
import { coupleShortNames, wedding } from "@/data/wedding";
import { TopNav } from "@/components/invitation/TopNav";
import { Footer } from "@/components/invitation/Footer";
import { FallingPetals } from "@/components/shared/FallingPetals";
import { BlossomBranch } from "@/components/shared/Blossoms";
import { Reveal } from "@/components/shared/Reveal";
import { RsvpHero } from "@/components/rsvp/RsvpHero";
import { RsvpForm } from "@/components/rsvp/RsvpForm";
import { ContactCard, DeadlineCard, NotesCard, RingsOrnament, RsvpClosing, WeddingDetailsCard } from "@/components/rsvp/RsvpInfoCards";

export const metadata: Metadata = {
  title: `RSVP · ${coupleShortNames}`,
  description: `Confirm your attendance at the wedding of ${coupleShortNames}. One RSVP per household.`,
  alternates: { canonical: wedding.routes.rsvp },
};

/**
 * /rsvp — one household response per form. Shares the invitation's navigation,
 * music, petals and footer. Copy and settings live in `wedding.rsvp`;
 * submission goes through `src/lib/rsvp/service.ts` (a mock for now).
 */
export default function RsvpPage() {
  return (
    <div
      className="relative min-h-screen overflow-x-clip"
      style={{
        background:
          "radial-gradient(ellipse 80% 40% at 50% 40%, rgba(255,250,244,.9), transparent 70%), linear-gradient(180deg, var(--ea-background,#f7e6dc) 0%, var(--ea-background-300,#fbefe7) 30%, var(--ea-background,#f8e6de) 60%, var(--ea-background,#f4dcd3) 100%)",
      }}
    >
      <FallingPetals density={0.5} />
      <TopNav page="rsvp" />
      <main>
        <RsvpHero />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          {/* edge florals — desktop only, kept clear of the form fields */}
          <BlossomBranch width={240} flip className="pointer-events-none absolute -left-40 top-40 hidden h-auto w-[240px] rotate-[100deg] opacity-90 xl:block" />
          <BlossomBranch width={240} className="pointer-events-none absolute -right-40 top-[55%] hidden h-auto w-[240px] -rotate-[100deg] opacity-90 xl:block" />

          <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
            <Reveal>
              <RsvpForm />
            </Reveal>
            <aside aria-label="Wedding information" className="space-y-6">
              <WeddingDetailsCard />
              <DeadlineCard />
              <ContactCard />
              <RingsOrnament />
              <NotesCard />
            </aside>
          </div>
        </div>

        <RsvpClosing />
      </main>
      <Footer />
    </div>
  );
}
