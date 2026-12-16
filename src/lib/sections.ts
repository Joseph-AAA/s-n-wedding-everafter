import type { ComponentType } from "react";
import { wedding } from "@/data/wedding";
import { CalendarIcon, EnvelopeIcon, FamilyIcon, GalleryIcon, HeartIcon, HomeIcon, PinIcon } from "@/components/shared/Icons";

/** Section anchors on the invitation page — shared by every navigation. */
export type SectionId = "invitation" | "details" | "families" | "story" | "gallery" | "rsvp" | "venue";

export interface SectionLink {
  id: SectionId;
  /** Show on the landing page's preview row. */
  inLandingPreview?: boolean;
  Icon: ComponentType<{ size?: number; className?: string }>;
}

/**
 * Labels are translated: nav.full.<id> (desktop), nav.short.<id> (mobile bar)
 * and nav.preview.<id> (landing preview row) in src/i18n/translations.
 */
const allSections: SectionLink[] = [
  { id: "invitation", Icon: HomeIcon },
  { id: "details", Icon: CalendarIcon, inLandingPreview: true },
  { id: "families", Icon: FamilyIcon },
  { id: "story", Icon: HeartIcon, inLandingPreview: true },
  { id: "gallery", Icon: GalleryIcon, inLandingPreview: true },
  { id: "rsvp", Icon: EnvelopeIcon, inLandingPreview: true },
  { id: "venue", Icon: PinIcon, inLandingPreview: true },
];

/** The sections in use — optional ones switched off in `wedding.show` are left out. */
export const sections: SectionLink[] = allSections.filter((s) => s.id !== "families" || wedding.show.families);

/** Scrolls the invitation to a section, below the fixed header. `instant` lands without animating. */
export function scrollToSection(id: SectionId, instant = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const offset = id === "invitation" ? 0 : 84;
  // offsetTop ignores transforms, so a section still sliding in with its
  // reveal animation is measured at its final position.
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  const top = y - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: instant || reduce ? "instant" : "smooth" });
}

/**
 * Hand-off for navigating from a separate page (e.g. /families) back into the
 * invitation. The invitation lives on "/" behind the envelope, so the target
 * section is parked here before a client-side navigation to "/#invitation";
 * <Experience> reads it on mount to open straight into the invitation and
 * scroll to that section. A hard reload starts fresh (null), as before.
 */
let incomingSection: SectionId | null = null;

export function navigateToInvitation(push: (href: string) => void, section: SectionId = "invitation") {
  incomingSection = section;
  push("/#invitation");
}

/** Read the parked section without clearing it (safe in render / Strict Mode). */
export function peekIncomingSection(): SectionId | null {
  return incomingSection;
}

export function clearIncomingSection() {
  incomingSection = null;
}
