import { unstable_cache } from "next/cache";
import { galleryPhotos as placeholderPhotos, isGalleryCategory, type GalleryPhoto } from "@/data/gallery";
import { createAdminClient, hasAdminAccess } from "@/lib/supabase/admin";
import { photoPublicUrl } from "@/lib/supabase/env";
import { isPageSlot, type PagePhotoMap } from "./pageSlots";

/** One row of the `photos` table. */
export interface PhotoRow {
  id: string;
  site_id: string;
  storage_path: string;
  category: string;
  alt: string;
  display_order: number;
  published: boolean;
  width: number | null;
  height: number | null;
  focus_x: number;
  focus_y: number;
  created_at: string;
}

export const PHOTO_COLUMNS = "id, site_id, storage_path, category, alt, display_order, published, width, height, focus_x, focus_y, created_at";

/** CSS object-position for a photo's chosen focus point (undefined = centre). */
export const focusPosition = (x: number | null | undefined, y: number | null | undefined) =>
  x == null || y == null || (x === 50 && y === 50) ? undefined : `${x}% ${y}%`;

/** Cache tag for a site's photos: dashboard changes call revalidateTag with it. */
export const photosTag = (siteId: string) => `photos:${siteId}`;

const placeholderKinds = ["couple", "landscape", "bouquet"] as const;

export function rowToGalleryPhoto(row: PhotoRow, i: number): GalleryPhoto | null {
  if (!isGalleryCategory(row.category)) return null;
  return {
    id: row.id,
    src: photoPublicUrl(row.storage_path),
    category: row.category,
    alt: row.alt,
    order: row.display_order,
    published: row.published,
    width: row.width ?? undefined,
    height: row.height ?? undefined,
    placeholder: placeholderKinds[i % placeholderKinds.length],
    position: focusPosition(row.focus_x, row.focus_y),
  };
}

async function loadPhotos(siteId: string): Promise<GalleryPhoto[] | null> {
  const { data, error } = await createAdminClient()
    .from("photos")
    .select(PHOTO_COLUMNS)
    .eq("site_id", siteId)
    .eq("published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Could not load gallery photos:", error.message);
    return null; // keep the page up; fall back to placeholders
  }
  return (data as PhotoRow[]).map(rowToGalleryPhoto).filter((p): p is GalleryPhoto => p !== null);
}

/**
 * The guest-facing gallery for a site: the couple's published photos, or the
 * illustrated placeholders until they upload their first one. Cached; the
 * dashboard refreshes it after every change.
 */
export async function getGalleryPhotos(siteId: string): Promise<GalleryPhoto[]> {
  if (!hasAdminAccess()) return placeholderPhotos;
  const cached = unstable_cache(() => loadPhotos(siteId), ["gallery-photos", siteId], { tags: [photosTag(siteId)], revalidate: 3600 });
  const photos = await cached();
  return photos && photos.length > 0 ? photos : placeholderPhotos;
}

// ── Page photos (fixed spots: couple photo, portraits, story milestones) ─────

export interface PagePhotoRow {
  slot: string;
  storage_path: string;
  focus_x: number;
  focus_y: number;
  width: number | null;
  height: number | null;
}

export const PAGE_PHOTO_COLUMNS = "slot, storage_path, focus_x, focus_y, width, height";

async function loadPagePhotos(siteId: string): Promise<PagePhotoMap> {
  const { data, error } = await createAdminClient().from("page_photos").select(PAGE_PHOTO_COLUMNS).eq("site_id", siteId);
  if (error) {
    console.error("Could not load page photos:", error.message);
    return {};
  }
  const map: PagePhotoMap = {};
  for (const row of data as PagePhotoRow[]) {
    if (isPageSlot(row.slot)) map[row.slot] = { src: photoPublicUrl(row.storage_path), position: focusPosition(row.focus_x, row.focus_y) };
  }
  return map;
}

/** The couple's photos for the fixed spots; empty spots keep their placeholders. Cached like the gallery. */
export async function getPagePhotos(siteId: string): Promise<PagePhotoMap> {
  if (!hasAdminAccess()) return {};
  return unstable_cache(() => loadPagePhotos(siteId), ["page-photos", siteId], { tags: [photosTag(siteId)], revalidate: 3600 })();
}
