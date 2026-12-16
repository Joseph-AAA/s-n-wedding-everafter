import type { Metadata } from "next";
import { coupleShortNames, wedding } from "@/data/wedding";
import { TopNav } from "@/components/invitation/TopNav";
import { Footer } from "@/components/invitation/Footer";
import { FallingPetals } from "@/components/shared/FallingPetals";
import { GalleryHero } from "@/components/gallery/GalleryHero";
import { GalleryExplorer } from "@/components/gallery/GalleryExplorer";
import { GalleryClosing } from "@/components/gallery/GalleryClosing";
import { translate } from "@/i18n/translate";
import { GalleryPhotosProvider } from "@/components/gallery/GalleryPhotos";
import { getGalleryPhotos } from "@/lib/photos/data";

// Rebuilt at most hourly, and at once whenever the couple changes photos.
export const revalidate = 3600;

export const metadata: Metadata = {
  // Server-rendered before the guest's language is known: English.
  title: `${translate("en", "gallery.title")} · ${coupleShortNames}`,
  description: `A collection of special moments of ${coupleShortNames}.`,
  alternates: { canonical: wedding.routes.gallery },
};

/**
 * /gallery — category cards, tabs, a filtered masonry grid and a lightbox.
 * Photos are the couple's uploads (src/lib/photos/data.ts). Shares the invitation's navigation,
 * music, petals and footer.
 */
export default async function GalleryPage() {
  const photos = await getGalleryPhotos(wedding.rsvp.weddingId);
  return (
    <div
      className="relative min-h-screen overflow-x-clip"
      style={{
        background:
          "radial-gradient(ellipse 80% 40% at 50% 40%, rgba(255,250,244,.9), transparent 70%), linear-gradient(180deg, var(--ea-background,#f7e6dc) 0%, var(--ea-background-300,#fbefe7) 30%, var(--ea-background,#f8e6de) 60%, var(--ea-background,#f4dcd3) 100%)",
      }}
    >
      <FallingPetals density={0.6} />
      <TopNav page="gallery" />
      <main>
        <GalleryHero />
        <GalleryPhotosProvider photos={photos}>
          <GalleryExplorer />
        </GalleryPhotosProvider>
        <GalleryClosing />
      </main>
      <Footer />
    </div>
  );
}
