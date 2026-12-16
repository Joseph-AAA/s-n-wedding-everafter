"use client";

import { motion, useReducedMotion } from "framer-motion";
import { wedding } from "@/data/wedding";
import { SceneBackdrop } from "@/components/shared/SceneBackdrop";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { FloralSpray } from "@/components/shared/Blossoms";
import { CornerFlourish, HeartDivider } from "@/components/shared/Ornaments";
import { HeartIcon } from "@/components/shared/Icons";
import { useT } from "@/i18n/useLanguage";
import { usePagePhoto } from "@/components/shared/PagePhotos";

const ease = [0.22, 1, 0.36, 1] as const;

/** RSVP hero — the couple photo beside a paper card with "R.S.V.P. · Kindly Respond". */
export function RsvpHero() {
  const couplePhoto = usePagePhoto("couple", wedding.storyPhoto);
  const reduce = useReducedMotion();
  const { t } = useT();
  const title = t("rsvp.title");
  const subtitle = t("rsvp.subtitle");
  const message = t("rsvp.heroMessage");

  const rise = (delay: number, y = 24) => ({
    initial: { opacity: 0, y: reduce ? 0 : y, filter: reduce ? "none" : "blur(5px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1.1, delay, ease },
  });

  return (
    <section aria-labelledby="rsvp-title" className="relative isolate overflow-hidden pb-14 pt-24 sm:pb-20 sm:pt-28">
      <SceneBackdrop horizon={70} arch={false} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--ea-background,#f7e6dc)]" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-2 md:gap-10 sm:px-6">
        {/* Title card (first on phones, right on desktop) */}
        <motion.div {...rise(0.15, 40)} className="relative md:order-2">
          <div className="relative rounded-[14px] paper-texture px-6 pb-8 pt-8 text-center shadow-[0_18px_40px_-12px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_45%,transparent)] sm:px-10 sm:pt-10">
            <div className="pointer-events-none absolute inset-[8px] rounded-[9px] border border-line/45" />
            <CornerFlourish size={50} className="absolute left-2 top-2" />
            <CornerFlourish size={50} className="absolute right-2 top-2 rotate-90" />

            <motion.div {...rise(0.45, 10)} className="flex items-center justify-center gap-3 text-gold">
              <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold sm:w-24" />
              <HeartIcon size={26} />
              <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold sm:w-24" />
            </motion.div>
            <motion.h1
              {...rise(0.6, 12)}
              id="rsvp-title"
              aria-label="RSVP"
              className="mt-1 font-script text-[64px] leading-[1.1] text-cocoa-gradient sm:text-[84px]"
            >
              {title}
            </motion.h1>
            <motion.p {...rise(0.72, 12)} className="font-script text-[32px] leading-tight text-cocoa sm:text-[40px]">
              {subtitle}
            </motion.p>
            <motion.p {...rise(0.85, 12)} className="mx-auto mt-3 max-w-sm font-display text-[18px] leading-relaxed text-cocoa sm:text-[20px]">
              {message}
            </motion.p>
            <motion.div {...rise(0.95, 10)}>
              <HeartDivider width={240} className="mx-auto mt-4" />
            </motion.div>
          </div>
          <FloralSpray width={200} flip className="pointer-events-none absolute -right-6 -top-10 h-auto w-[140px] animate-sway sm:w-[190px]" />
        </motion.div>

        {/* Couple photo */}
        <motion.div {...rise(0.3, 30)} className="relative md:order-1">
          <div className="relative rounded-[18px] border border-line/60 bg-white/40 p-1.5 shadow-[0_18px_40px_-14px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_45%,transparent)]">
            <PhotoFrame photo={couplePhoto} priority sizes="(max-width: 768px) 100vw, 50vw" className="aspect-[4/3] w-full rounded-[13px]" />
          </div>
          <FloralSpray width={220} className="pointer-events-none absolute -bottom-10 -left-8 h-auto w-[150px] animate-sway [animation-delay:-3s] sm:w-[210px]" />
        </motion.div>
      </div>
    </section>
  );
}
