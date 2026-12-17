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

/** Names of the frame shapes (translations: dashboard.position.shapes.*). */
export type SlotShapeName = "photoStrip" | "galleryCover" | "pageTops" | "invitationCard" | "roundPortrait" | "storyPhoto";

/** The frame shapes a spot is shown in, for the position previews. */
export interface SlotShape {
  label: SlotShapeName;
  /** Width ÷ height. */
  ratio: number;
  round?: boolean;
}

/** Label and description of each spot are translated: dashboard.pagePhotos.slots.<id>. */
export interface PageSlot {
  id: PageSlotId;
  group: "main" | "families" | "story";
  shapes: SlotShape[];
}

export const pageSlots: PageSlot[] = [
  {
    id: "couple",
    group: "main",
    shapes: [
      { label: "pageTops", ratio: 4 / 3 },
      { label: "invitationCard", ratio: 16 / 10 },
    ],
  },
  { id: "families", group: "families", shapes: [{ label: "invitationCard", ratio: 16 / 10 }] },
  { id: "groom-portrait", group: "families", shapes: [{ label: "roundPortrait", ratio: 1, round: true }] },
  { id: "bride-portrait", group: "families", shapes: [{ label: "roundPortrait", ratio: 1, round: true }] },
  { id: "story-met", group: "story", shapes: [{ label: "storyPhoto", ratio: 4 / 3 }] },
  { id: "story-closer", group: "story", shapes: [{ label: "storyPhoto", ratio: 4 / 3 }] },
  { id: "story-proposal", group: "story", shapes: [{ label: "storyPhoto", ratio: 4 / 3 }] },
  { id: "story-next", group: "story", shapes: [{ label: "storyPhoto", ratio: 4 / 3 }] },
];

/** A filled spot, as the website uses it. */
export interface PagePhoto {
  src: string;
  /** CSS object-position, or undefined for centre. */
  position?: string;
}

export type PagePhotoMap = Partial<Record<PageSlotId, PagePhoto>>;
