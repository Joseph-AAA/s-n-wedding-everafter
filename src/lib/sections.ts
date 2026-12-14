import type { ComponentType } from "react";
import { CalendarIcon, EnvelopeIcon, FamilyIcon, GalleryIcon, HeartIcon, HomeIcon, PinIcon } from "@/components/shared/Icons";

/** Section anchors on the invitation page — shared by every navigation. */
export type SectionId = "invitation" | "details" | "families" | "story" | "gallery" | "rsvp" | "venue";

export interface SectionLink {
  id: SectionId;
  label: string;
  /** Compact label for the mobile bottom bar (defaults to `label`). */
  shortLabel?: string;
  /** Show on the landing page's preview row. */
  inLandingPreview?: boolean;
  /** Longer label used on the landing preview row. */
  previewLabel: string;
  Icon: ComponentType<{ size?: number; className?: string }>;
}

export const sections: SectionLink[] = [
  { id: "invitation", label: "Invitation", shortLabel: "Home", previewLabel: "Invitation", Icon: HomeIcon },
  { id: "details", label: "Details", previewLabel: "Wedding Details", Icon: CalendarIcon, inLandingPreview: true },
  { id: "families", label: "Our Families", shortLabel: "Families", previewLabel: "Our Families", Icon: FamilyIcon },
  { id: "story", label: "Our Story", shortLabel: "Story", previewLabel: "Our Story", Icon: HeartIcon, inLandingPreview: true },
  { id: "gallery", label: "Gallery", previewLabel: "Gallery", Icon: GalleryIcon, inLandingPreview: true },
  { id: "rsvp", label: "RSVP", previewLabel: "RSVP", Icon: EnvelopeIcon, inLandingPreview: true },
  { id: "venue", label: "Venue", previewLabel: "Venue Map", Icon: PinIcon, inLandingPreview: true },
];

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
