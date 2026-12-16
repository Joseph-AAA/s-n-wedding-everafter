import type { PhotoPlaceholder } from "./wedding";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  GALLERY DATA — placeholder photos and helpers for the /gallery page.
 *
 *  Real photos are uploaded by the couple in the dashboard (/dashboard/photos)
 *  and loaded from Supabase by src/lib/photos/data.ts. The placeholders below
 *  are shown only until the first photo is uploaded (or while Supabase is not
 *  configured).
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Each photo maps 1:1 onto a future database row, e.g. a Supabase table:
 *
 *    gallery_photos (
 *      id             uuid primary key,
 *      storage_path   text,        -- object path in a Supabase Storage bucket
 *      category       text,        -- one of GalleryCategoryId
 *      alt            text,
 *      display_order  int,
 *      published      boolean,
 *      width int, height int       -- optional, for exact masonry proportions
 *    )
 *
 *  To swap in real photos today: put files in /public/images/gallery and set
 *  `src` (e.g. "/images/gallery/pre-wedding-01.jpg"). For photos served from
 *  Supabase Storage, `src` is the public URL — add the Storage host to
 *  `images.remotePatterns` in next.config.ts.
 *
 *  ⚠️  PLACEHOLDER — every entry below has `src: null`: an illustrated
 *      "Photo coming soon" tile, not a real photo. Replace them with the
 *      couple's own photos (or delete them); never use stock/AI images.
 */

export type GalleryCategoryId = "pre-wedding" | "journey" | "engagement" | "moments";

/** Labels and descriptions are translated: gallery.categories.<id>.label / .description. */
export interface GalleryCategory {
  id: GalleryCategoryId;
}

export interface GalleryPhoto {
  id: string;
  /** Image URL or /public path. `null` → temporary illustrated placeholder. */
  src: string | null;
  category: GalleryCategoryId;
  alt: string;
  /** Ascending display order within the gallery. */
  order: number;
  /** Only published photos are shown to guests. */
  published: boolean;
  /** Optional intrinsic size — gives the masonry grid exact proportions. */
  width?: number;
  height?: number;
  /** Illustration used while `src` is null. */
  placeholder: PhotoPlaceholder;
  /** Which part stays visible when cropped (CSS object-position), set in the dashboard. */
  position?: string;
}

export const galleryCategories: GalleryCategory[] = [
  { id: "pre-wedding" },
  { id: "journey" },
  { id: "engagement" }, // shown as "Proposal"
  { id: "moments" },
];

/** PLACEHOLDER entries — see the note at the top of this file. */
export const galleryPhotos: GalleryPhoto[] = [
  { id: "pw-1", src: null, category: "pre-wedding", alt: "Pre-wedding photo (placeholder)", order: 1, published: true, placeholder: "couple" },
  { id: "pw-2", src: null, category: "pre-wedding", alt: "Pre-wedding photo (placeholder)", order: 2, published: true, placeholder: "landscape" },
  { id: "pw-3", src: null, category: "pre-wedding", alt: "Pre-wedding photo (placeholder)", order: 3, published: true, placeholder: "bouquet" },
  { id: "jr-1", src: null, category: "journey", alt: "Our journey photo (placeholder)", order: 4, published: true, placeholder: "landscape" },
  { id: "jr-2", src: null, category: "journey", alt: "Our journey photo (placeholder)", order: 5, published: true, placeholder: "couple" },
  { id: "jr-3", src: null, category: "journey", alt: "Our journey photo (placeholder)", order: 6, published: true, placeholder: "bouquet" },
  { id: "mo-1", src: null, category: "moments", alt: "Moments photo (placeholder)", order: 7, published: true, placeholder: "bouquet" },
  { id: "mo-2", src: null, category: "moments", alt: "Moments photo (placeholder)", order: 8, published: true, placeholder: "couple" },
  { id: "mo-3", src: null, category: "moments", alt: "Moments photo (placeholder)", order: 9, published: true, placeholder: "landscape" },
  // Proposal (id "engagement", kept because stored photos use it): none yet — the page shows its "Photos coming soon" state.
];

/** Published photos in display order, optionally limited to one category. */
export function publishedPhotos(photos: GalleryPhoto[], category?: GalleryCategoryId | "all"): GalleryPhoto[] {
  return photos
    .filter((p) => p.published && (!category || category === "all" || p.category === category))
    .sort((a, b) => a.order - b.order);
}

/** Real (non-placeholder) published photos in a category — used for counts. */
export function realPhotoCount(photos: GalleryPhoto[], category: GalleryCategoryId): number {
  return publishedPhotos(photos, category).filter((p) => p.src).length;
}

export const galleryCategoryIds = galleryCategories.map((c) => c.id);
export const isGalleryCategory = (v: unknown): v is GalleryCategoryId => galleryCategoryIds.includes(v as GalleryCategoryId);
