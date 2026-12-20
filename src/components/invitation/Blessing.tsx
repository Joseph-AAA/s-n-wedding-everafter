"use client";

import Image from "next/image";
import { Reveal } from "@/components/shared/Reveal";
import { useT } from "@/i18n/useLanguage";
import { SectionHeading } from "./SectionHeading";

/**
 * Closing "With love & thanks": the couple in Karen dress beside a Karen bronze drum
 * (illustrations supplied by the studio; the drum is shown without the flag).
 */
export function Blessing() {
  const { t } = useT();
  return (
    <section id="blessing" aria-labelledby="blessing-heading" className="relative mt-16 scroll-mt-24 px-4">
      <SectionHeading id="blessing-heading">{t("blessing.title")}</SectionHeading>
      <Reveal delay={0.05}>
        <p className="mx-auto mt-4 max-w-xl text-center font-display text-[19px] leading-relaxed text-cocoa">{t("blessing.message")}</p>
      </Reveal>
      <Reveal delay={0.1} className="relative mx-auto mt-6 flex max-w-2xl items-end justify-center">
        {/* soft ground shadow */}
        <div className="pointer-events-none absolute bottom-1 left-1/2 h-8 w-[70%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--ea-foreground,#6e4628)_22%,transparent),transparent)]" />
        <Image
          src="/images/karen/drum.webp"
          alt={t("blessing.drumAlt")}
          width={560}
          height={466}
          sizes="(min-width: 640px) 220px, 34vw"
          className="relative z-10 -mr-[6%] mb-1 h-auto w-[34%] sm:w-[220px]"
        />
        <Image
          src="/images/karen/couple.webp"
          alt={t("blessing.coupleAlt")}
          width={392}
          height={700}
          sizes="(min-width: 640px) 200px, 34vw"
          className="relative z-20 h-auto w-[36%] sm:w-[200px]"
        />
      </Reveal>
    </section>
  );
}
