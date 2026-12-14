import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { HeartDivider } from "@/components/shared/Ornaments";

/**
 * Shown for pages that are planned but not built yet (Our Story, Gallery,
 * RSVP…), so links from the invitation never land on a bare 404.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(180deg,var(--ea-background,#f7e6dc),var(--ea-background-300,#fbefe7))] px-6 text-center">
      <Logo tone="dark" size="lg" />
      <p className="mt-10 font-script text-5xl text-cocoa">Coming Soon</p>
      <HeartDivider width={260} className="mt-3" />
      <p className="mt-4 max-w-sm font-display text-lg text-cocoa-soft">This part of our invitation is being lovingly prepared. Please check back soon.</p>
      <Link
        href="/#invitation"
        className="mt-8 inline-flex h-11 items-center rounded-full border border-line/80 bg-white/70 px-7 font-display text-[17px] font-semibold text-cocoa shadow-[0_3px_12px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_14%,transparent)] transition hover:bg-white"
      >
        Back to the invitation
      </Link>
    </main>
  );
}
