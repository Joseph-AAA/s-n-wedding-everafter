"use client";

import { motion, useReducedMotion } from "framer-motion";
import { wedding } from "@/data/wedding";
import { SceneBackdrop } from "@/components/shared/SceneBackdrop";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { FloralSpray } from "@/components/shared/Blossoms";
import { CornerFlourish, HeartDivider } from "@/components/shared/Ornaments";
import { useT } from "@/i18n/useLanguage";
import { usePagePhoto } from "@/components/shared/PagePhotos";

const ease = [0.22, 1, 0.36, 1] as const;

/** A. Our Gallery hero — couple photo and title card over the shared garden scene. */
export function GalleryHero() {
  const couplePhoto = usePagePhoto("couple", wedding.storyPhoto);
  const reduce = useReducedMotion();
  const { t, tList, locale } = useT();

  const rise = (delay: number, y = 24) => ({
    initial: { opacity: 0, y: reduce ? 0 : y, filter: reduce ? "none" : "blur(5px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1.1, delay, ease },
  });

  return (
    <section aria-labelledby="gallery-title" className="relative isolate overflow-hidden pb-20 pt-24 sm:pb-24 sm:pt-28">
      <SceneBackdrop horizon={70} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--ea-background,#f7e6dc)]" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-[1.05fr_1fr] md:gap-10 sm:px-6">
        {/* Title card (first on phones, right on desktop) */}
        <motion.div {...rise(0.15, 40)} className="relative md:order-2">
          <div className="relative rounded-[14px] paper-texture px-6 pb-9 pt-8 text-center shadow-[0_18px_40px_-12px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_45%,transparent)] sm:px-10 sm:pt-10">
            <div className="pointer-events-none absolute inset-[8px] rounded-[9px] border border-line/45" />
            <CornerFlourish size={50} className="absolute left-2 top-2" />
            <CornerFlourish size={50} className="absolute right-2 top-2 rotate-90" />

            <motion.div {...rise(0.45, 10)}>
              <HeartDivider width={240} className="mx-auto" />
            </motion.div>
            <motion.h1
              {...rise(0.6, 12)}
              id="gallery-title"
              className={`mt-1 font-script text-cocoa-gradient ${
                // Burmese is wider: sized to stay on one line on phones and beside the photo from tablet width up.
                locale === "my" ? "text-[30px] leading-[1.3] min-[380px]:text-[33px] min-[420px]:text-[36px] sm:text-[52px] md:text-[40px] lg:text-[52px]" : "text-[64px] leading-[1.1] sm:text-[84px]"
              }`}
            >
              {t("gallery.title")}
            </motion.h1>
            <motion.p {...rise(0.75, 12)} className="mt-2 font-display text-[12px] uppercase tracking-[0.18em] text-cocoa sm:text-[15px] sm:tracking-invite">
              {tList("gallery.subtitle").map((line, i) => (
                <span key={line} className={`block ${i ? "mt-1" : ""}`}>
                  {line}
                </span>
              ))}
            </motion.p>
            <motion.div {...rise(0.9, 10)}>
              <HeartDivider width={200} className="mx-auto mt-4" />
            </motion.div>
          </div>
        </motion.div>

        {/* Couple photo */}
        <motion.div {...rise(0.3, 30)} className="relative md:order-1">
          <div className="relative rounded-[18px] border border-line/60 bg-white/40 p-1.5 shadow-[0_18px_40px_-14px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_45%,transparent)]">
            <PhotoFrame
              photo={couplePhoto}
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="aspect-[4/3] w-full rounded-[13px]"
            />
          </div>
          <FloralSpray width={220} className="pointer-events-none absolute -bottom-10 -left-8 h-auto w-[160px] animate-sway sm:w-[210px]" />
        </motion.div>
      </div>
    </section>
  );
}
