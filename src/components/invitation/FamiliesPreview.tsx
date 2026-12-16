"use client";

import { wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { Reveal } from "@/components/shared/Reveal";
import { GoldButton } from "@/components/shared/GoldButton";
import { ArrowRightIcon } from "@/components/shared/Icons";
import { FloralSpray } from "@/components/shared/Blossoms";
import { usePagePhoto } from "@/components/shared/PagePhotos";

/**
 * Our Families teaser — mirrors the Our Story preview's layout, spacing and
 * button styling. Uses illustrated placeholder art until a family photo is
 * supplied in `wedding.familiesPhoto`. No family details are shown here.
 */
export function FamiliesPreview() {
  const familiesPhoto = usePagePhoto("families", wedding.familiesPhoto);
  const { t } = useT();
  return (
    <section id="families" aria-labelledby="families-heading" className="relative mt-14 scroll-mt-24 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--ea-background-300,#ffece2)_0%,transparent),color-mix(in_srgb,var(--ea-background-200,#fff4ec)_70%,transparent)_45%,color-mix(in_srgb,var(--ea-background-200,#fff4ec)_0%,transparent))]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 md:grid-cols-[1.1fr_1fr] md:gap-10">
        <Reveal className="relative">
          <PhotoFrame
            photo={familiesPhoto}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="aspect-[16/10] w-full"
            style={{
              maskImage: "radial-gradient(ellipse 72% 78% at 50% 50%, #000 58%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 72% 78% at 50% 50%, #000 58%, transparent 100%)",
            }}
          />
        </Reveal>
        <Reveal delay={0.15} className="relative pb-6 text-center md:pb-0 md:text-left">
          <h2 id="families-heading" className="inline-flex items-center gap-3 font-script text-[42px] leading-none text-cocoa sm:text-[50px]">
            {t("previews.familiesHeading")}
            <svg width="64" height="24" viewBox="0 0 64 24" aria-hidden="true">
              <path d="M2 18c14 2 20-4 26-8M30 16c-5-4-7-7-6-10 1-3 5-4 7-1 2-3 6-2 7 1 1 3-1 6-8 10Zm8-4c8 4 16 6 24 4" fill="none" strokeWidth="1.1" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
            </svg>
          </h2>
          <p className="mx-auto mt-3 max-w-md font-display text-[19px] leading-relaxed text-cocoa md:mx-0">{t("previews.familiesExcerpt")}</p>
          <div className="mt-5">
            <GoldButton href={wedding.routes.families} size="sm">
              {t("previews.familiesButton")} <ArrowRightIcon size={16} />
            </GoldButton>
          </div>
        </Reveal>
      </div>
      <FloralSpray width={220} className="pointer-events-none absolute -left-8 top-0 hidden h-auto w-[200px] rotate-180 opacity-90 lg:block" />
    </section>
  );
}
