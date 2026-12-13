import type { Metadata } from "next";
import Link from "next/link";
import { wedding } from "@/data/wedding";
import { Logo } from "@/components/shared/Logo";
import { HeartDivider } from "@/components/shared/Ornaments";

export const metadata: Metadata = {
  title: `${wedding.copy.familiesHeading} · ${wedding.couple.groom.name} & ${wedding.couple.bride.name}`,
};

/**
 * /families — placeholder route. The detailed family page will be built later;
 * no family names or photos are shown until the couple supplies them.
 */
export default function FamiliesPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(180deg,#f7e6dc,#fbefe7)] px-6 text-center">
      <Logo tone="dark" size="lg" />
      <h1 className="mt-10 font-script text-5xl text-cocoa sm:text-6xl">{wedding.copy.familiesHeading}</h1>
      <HeartDivider width={260} className="mt-3" />
      <p className="mt-4 max-w-md font-display text-lg text-cocoa-soft">
        This page is being lovingly prepared. Please check back soon.
      </p>
      <Link
        href="/#invitation"
        className="mt-8 inline-flex h-11 items-center rounded-full border border-gold/80 bg-white/70 px-7 font-display text-[17px] font-semibold text-cocoa shadow-[0_3px_12px_rgba(169,124,60,.14)] transition hover:bg-white"
      >
        ← Back to the invitation
      </Link>
    </main>
  );
}
