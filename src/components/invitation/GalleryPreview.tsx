"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { wedding } from "@/data/wedding";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { useGalleryPhotos } from "@/components/gallery/GalleryPhotos";
import { GoldButton } from "@/components/shared/GoldButton";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/shared/Icons";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "./SectionHeading";
import { useT } from "@/i18n/useLanguage";

/** E. Gallery preview — a snap-scrolling strip of photo cards with arrows. */
export function GalleryPreview() {
  const { t } = useT();
  const uploaded = useGalleryPhotos().filter((p) => p.src && p.published);
  // The couple's first photos once uploaded; the illustrated placeholders until then.
  const strip = uploaded.length > 0
    ? uploaded.slice(0, 8).map((p) => ({ src: p.src, alt: p.alt, placeholder: p.placeholder, position: p.position }))
    : wedding.gallery;
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = trackRef.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const page = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const arrow = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line/60 bg-white/80 text-cocoa shadow-[0_3px_12px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_20%,transparent)] transition-all hover:bg-white hover:shadow-[0_5px_16px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_30%,transparent)] disabled:opacity-35 disabled:hover:shadow-none";

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="relative scroll-mt-24 px-2 pt-12 sm:px-4">
      <SectionHeading id="gallery-heading">{t("previews.galleryHeading")}</SectionHeading>

      <Reveal delay={0.1} className="mx-auto mt-7 flex max-w-6xl items-center gap-2 sm:gap-4">
        <button type="button" className={`${arrow} hidden sm:flex`} onClick={() => page(-1)} disabled={!canPrev} aria-label={t("previews.previousPhotos")}>
          <ChevronLeftIcon size={20} />
        </button>
        <div
          ref={trackRef}
          className="no-scrollbar flex flex-1 snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth py-3 before:w-[calc(16%-16px)] before:shrink-0 before:content-[''] after:w-[calc(16%-16px)] after:shrink-0 after:content-[''] sm:gap-5 sm:px-2 sm:before:hidden sm:after:hidden"
          role="region"
          aria-label={t("previews.galleryRegion")}
          tabIndex={0}
        >
          {strip.map((photo, i) => (
            <motion.figure
              key={i}
              data-card
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="w-[68%] shrink-0 snap-center overflow-hidden sm:snap-start rounded-2xl border-[3px] border-white bg-white shadow-[0_10px_24px_-8px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] sm:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)]"
            >
              <PhotoFrame photo={photo} className="aspect-[4/3] w-full" />
              <figcaption className="sr-only">{photo.alt}</figcaption>
            </motion.figure>
          ))}
        </div>
        <button type="button" className={`${arrow} hidden sm:flex`} onClick={() => page(1)} disabled={!canNext} aria-label={t("previews.nextPhotos")}>
          <ChevronRightIcon size={20} />
        </button>
      </Reveal>

      <div className="mt-5 flex items-center justify-center gap-3">
        <button type="button" className={`${arrow} sm:hidden`} onClick={() => page(-1)} disabled={!canPrev} aria-label={t("previews.previousPhotos")}>
          <ChevronLeftIcon size={18} />
        </button>
        <GoldButton href={wedding.routes.gallery} variant="outline" size="sm">
          {t("previews.galleryButton")} <ArrowRightIcon size={16} />
        </GoldButton>
        <button type="button" className={`${arrow} sm:hidden`} onClick={() => page(1)} disabled={!canNext} aria-label={t("previews.nextPhotos")}>
          <ChevronRightIcon size={18} />
        </button>
      </div>
    </section>
  );
}
