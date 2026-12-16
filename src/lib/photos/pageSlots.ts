/**
 * Fixed photo spots on the website, each filled by one photo the couple
 * uploads in the dashboard (table public.page_photos). Until a spot has a
 * photo, the site shows its illustrated placeholder.
 */
export const pageSlotIds = [
  "couple",
  "families",
  "groom-portrait",
  "bride-portrait",
  "story-met",
  "story-closer",
  "story-proposal",
  "story-next",
] as const;

export type PageSlotId = (typeof pageSlotIds)[number];

export const isPageSlot = (v: unknown): v is PageSlotId => pageSlotIds.includes(v as PageSlotId);

/** The frame shapes a spot is shown in, for the position previews. */
export interface SlotShape {
  label: string;
  /** Width ÷ height. */
  ratio: number;
  round?: boolean;
}

export interface PageSlot {
  id: PageSlotId;
  group: "Main" | "Our Families" | "Our Story";
  label: string;
  where: string;
  shapes: SlotShape[];
}

export const pageSlots: PageSlot[] = [
  {
    id: "couple",
    group: "Main",
    label: "Main couple photo",
    where: "Invitation's “Our Story” card and the top of the Our Story, Families, Gallery and RSVP pages",
    shapes: [
      { label: "Page tops", ratio: 4 / 3 },
      { label: "Invitation card", ratio: 16 / 10 },
    ],
  },
  {
    id: "families",
    group: "Our Families",
    label: "Families photo",
    where: "Invitation's “Our Families” card",
    shapes: [{ label: "Invitation card", ratio: 16 / 10 }],
  },
  { id: "groom-portrait", group: "Our Families", label: "Groom's portrait", where: "Families page, “About the groom”", shapes: [{ label: "Round portrait", ratio: 1, round: true }] },
  { id: "bride-portrait", group: "Our Families", label: "Bride's portrait", where: "Families page, “About the bride”", shapes: [{ label: "Round portrait", ratio: 1, round: true }] },
  { id: "story-met", group: "Our Story", label: "How We Met", where: "Our Story page, first milestone", shapes: [{ label: "Story photo", ratio: 4 / 3 }] },
  { id: "story-closer", group: "Our Story", label: "Growing Closer", where: "Our Story page, second milestone", shapes: [{ label: "Story photo", ratio: 4 / 3 }] },
  { id: "story-proposal", group: "Our Story", label: "The Proposal", where: "Our Story page, third milestone", shapes: [{ label: "Story photo", ratio: 4 / 3 }] },
  { id: "story-next", group: "Our Story", label: "Our Next Chapter", where: "Our Story page, last milestone", shapes: [{ label: "Story photo", ratio: 4 / 3 }] },
];

/** A filled spot, as the website uses it. */
export interface PagePhoto {
  src: string;
  /** CSS object-position, or undefined for centre. */
  position?: string;
}

export type PagePhotoMap = Partial<Record<PageSlotId, PagePhoto>>;
