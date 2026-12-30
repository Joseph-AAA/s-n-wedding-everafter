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

const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where the page scrolls to for a section, below the header. */
function sectionTop(id: SectionId): number | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const offset = id === "invitation" ? 0 : 84;
  // offsetTop ignores transforms, so a section still sliding in with its
  // reveal animation is measured at its final position.
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return Math.max(0, y - offset);
}

/** Sent whenever the guest is taken to a section, so a glide still running gives way. */
export const SECTION_EVENT = "everafter:section";

/** Scrolls the invitation to a section. `instant` lands without animating. */
export function scrollToSection(id: SectionId, instant = false) {
  const top = sectionTop(id);
  window.dispatchEvent(new Event(SECTION_EVENT));
  if (top !== null) window.scrollTo({ top, behavior: instant || lessMotion() ? "instant" : "smooth" });
}

/**
 * The calm change from another page's menu to a section of the invitation, in ms:
 * the page fades out (FADE_OUT, also in globals.css), the invitation fades in and is seen
 * for a moment (LOOK), then it scrolls down, GLIDE_MIN to GLIDE_MAX depending on how far.
 */
export const FADE_OUT = 500;
export const LOOK = 1000;
const GLIDE_MIN = 1400;
const GLIDE_MAX = 2600;

/** Scrolls to a section at a steady, gentle speed (browsers rush long distances). Returns a way to stop. */
export function glideToSection(id: SectionId, done: () => void): () => void {
  if (lessMotion()) {
    scrollToSection(id, true);
    done();
    return () => {};
  }
  const from = window.scrollY;
  const ms = Math.min(GLIDE_MAX, Math.max(GLIDE_MIN, Math.abs((sectionTop(id) ?? from) - from) * 0.8));
  let start: number | null = null;
  let frame = requestAnimationFrame(function step(now) {
    start ??= now;
    const t = Math.min(1, (now - start) / ms);
    const eased = (1 - Math.cos(Math.PI * t)) / 2;
    // Measured every time: pictures loading above can still move the section.
    const to = sectionTop(id) ?? from;
    window.scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
    if (t < 1) frame = requestAnimationFrame(step);
    else done();
  });
  return () => cancelAnimationFrame(frame);
}

/**
 * Hand-off for navigating from a separate page (e.g. /families) back into the
 * invitation. The invitation lives on "/" behind the envelope, so the target
 * section is parked here before a client-side navigation to "/#invitation";
 * <Experience> reads it on mount to open straight into the invitation and
 * scroll to that section.
 *
 * It is also kept in sessionStorage for a moment: if the site was updated while the guest
 * had it open, or their connection drops, the browser loads "/" from scratch instead, and
 * without this they would land on the closed envelope.
 */
let incomingSection: SectionId | null = null;
export const ARRIVING_KEY = "everafter:arriving";
/** How long a parked section survives a full page load (ms). */
export const ARRIVING_FOR = 30000;

/** Parks the section to open at. Can be called again to change it, until the invitation shows. */
export function parkSection(section: SectionId) {
  incomingSection = section;
  try {
    sessionStorage.setItem(ARRIVING_KEY, JSON.stringify({ section, at: Date.now() }));
  } catch {} // storage switched off: only the full-reload case loses the section
}

export function navigateToInvitation(push: (href: string) => void, section: SectionId = "invitation") {
  parkSection(section);
  push("/#invitation");
}

/** Read the parked section without clearing it (safe in render / Strict Mode). */
export function peekIncomingSection(): SectionId | null {
  return incomingSection;
}

/** After a full page load: picks up the section parked just before it. True when there was one. */
export function recoverIncomingSection(): boolean {
  if (incomingSection) return false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(ARRIVING_KEY) ?? "null") as { section: SectionId; at: number } | null;
    if (!saved || Date.now() - saved.at > ARRIVING_FOR || !sections.some((s) => s.id === saved.section)) return false;
    incomingSection = saved.section;
    return true;
  } catch {
    return false;
  }
}

export function clearIncomingSection() {
  incomingSection = null;
  try {
    sessionStorage.removeItem(ARRIVING_KEY);
  } catch {}
}
