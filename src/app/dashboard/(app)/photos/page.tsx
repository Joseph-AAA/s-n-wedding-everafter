import { requireMember } from "@/lib/dashboard/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { photoPublicUrl } from "@/lib/supabase/env";
import { PAGE_PHOTO_COLUMNS, PHOTO_COLUMNS, type PagePhotoRow, type PhotoRow } from "@/lib/photos/data";
import { isPageSlot } from "@/lib/photos/pageSlots";
import { PhotoManager, type ManagedPhoto } from "@/components/dashboard/PhotoManager";
import { PagePhotoManager, type ManagedPagePhoto } from "@/components/dashboard/PagePhotoManager";
import { PhotosTabs } from "@/components/dashboard/PhotosTabs";
import { T } from "@/components/dashboard/T";
import { isGalleryCategory } from "@/data/gallery";

export default async function PhotosPage() {
  const member = await requireMember();
  const db = createAdminClient();
  const [gallery, pages] = await Promise.all([
    db.from("photos").select(PHOTO_COLUMNS).eq("site_id", member.siteId).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
    db.from("page_photos").select(PAGE_PHOTO_COLUMNS).eq("site_id", member.siteId),
  ]);

  if (gallery.error || pages.error) {
    return <p className="dash-card p-6 text-red-800">
        <T k="dashboard.photos.loadError" />
      </p>;
  }
  const photos: ManagedPhoto[] = (gallery.data as PhotoRow[])
    .filter((r) => isGalleryCategory(r.category))
    .map((r) => ({
      id: r.id,
      url: photoPublicUrl(r.storage_path),
      category: r.category as ManagedPhoto["category"],
      published: r.published,
      alt: r.alt,
      focusX: r.focus_x ?? 50,
      focusY: r.focus_y ?? 50,
    }));
  const pagePhotos: ManagedPagePhoto[] = (pages.data as PagePhotoRow[])
    .filter((r) => isPageSlot(r.slot))
    .map((r) => ({ slot: r.slot as ManagedPagePhoto["slot"], url: photoPublicUrl(r.storage_path), focusX: r.focus_x, focusY: r.focus_y }));

  return <PhotosTabs gallery={<PhotoManager photos={photos} />} pages={<PagePhotoManager photos={pagePhotos} />} />;
}
