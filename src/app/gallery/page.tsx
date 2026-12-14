import type { Metadata } from "next";
import { coupleShortNames, wedding } from "@/data/wedding";
import { TopNav } from "@/components/invitation/TopNav";
import { Footer } from "@/components/invitation/Footer";
import { FallingPetals } from "@/components/shared/FallingPetals";
import { Reveal } from "@/components/shared/Reveal";
import { FloralSpray } from "@/components/shared/Blossoms";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import { GalleryHero } from "@/components/gallery/GalleryHero";
import { GalleryExplorer } from "@/components/gallery/GalleryExplorer";

export const metadata: Metadata = {
  title: `${wedding.galleryPage.title} · ${coupleShortNames}`,
  description: `A collection of special moments of ${coupleShortNames}.`,
  alternates: { canonical: wedding.routes.gallery },
};

/**
 * /gallery — category cards, tabs, a filtered masonry grid and a lightbox.
 * Photos come from src/data/gallery.ts. Shares the invitation's navigation,
 * music, petals and footer.
 */
export default function GalleryPage() {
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
        <GalleryExplorer />
        <section aria-label="Closing message" className="relative mt-16 overflow-hidden px-4 py-10 sm:px-6">
          <FloralSpray width={240} className="pointer-events-none absolute -left-10 bottom-0 h-auto w-[150px] animate-sway sm:w-[230px]" />
          <FloralSpray width={240} flip className="pointer-events-none absolute -right-10 bottom-0 h-auto w-[150px] animate-sway [animation-delay:-3.5s] sm:w-[230px]" />
          <Reveal className="relative mx-auto flex max-w-3xl items-center justify-center gap-3 text-center sm:gap-6">
            <Laurel size={78} className="hidden shrink-0 sm:block" />
            <div>
              <p className="font-script text-[30px] leading-snug text-cocoa sm:text-[40px]">
                <span aria-hidden="true" className="mr-1 font-display text-gold-deep">“</span>
                {wedding.galleryPage.closingQuote}
                <span aria-hidden="true" className="ml-1 font-display text-gold-deep">”</span>
              </p>
              <HeartDivider width={320} className="mx-auto mt-3" />
            </div>
            <Laurel size={78} flip className="hidden shrink-0 sm:block" />
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
}
