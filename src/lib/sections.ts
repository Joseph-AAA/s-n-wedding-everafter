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

export function scrollToSection(id: SectionId) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const offset = id === "invitation" ? 0 : 84;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
}
