import { Experience } from "@/components/Experience";
import { GalleryPhotosProvider } from "@/components/gallery/GalleryPhotos";
import { getGalleryPhotos } from "@/lib/photos/data";
import { wedding } from "@/data/wedding";

// Rebuilt at most hourly, and at once whenever the couple changes photos.
export const revalidate = 3600;

export default async function Home() {
  const photos = await getGalleryPhotos(wedding.rsvp.weddingId);
  return (
    <GalleryPhotosProvider photos={photos}>
      <Experience />
    </GalleryPhotosProvider>
  );
}
