"use client";

import { Reveal } from "@/components/shared/Reveal";
import { FloralSpray } from "@/components/shared/Blossoms";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import { useT } from "@/i18n/useLanguage";

/** "Every photo tells a part of our story." sign-off under the gallery. */
export function GalleryClosing() {
  const { t } = useT();
  return (
    <section aria-label={t("common.closingMessageLabel")} className="relative mt-16 overflow-hidden px-4 py-10 sm:px-6">
      <FloralSpray width={240} className="pointer-events-none absolute -left-10 bottom-0 h-auto w-[150px] animate-sway sm:w-[230px]" />
      <FloralSpray width={240} flip className="pointer-events-none absolute -right-10 bottom-0 h-auto w-[150px] animate-sway [animation-delay:-3.5s] sm:w-[230px]" />
      <Reveal className="relative mx-auto flex max-w-3xl items-center justify-center gap-3 text-center sm:gap-6">
        <Laurel size={78} className="hidden shrink-0 sm:block" />
        <div>
          <p className="font-script text-[30px] leading-snug text-cocoa sm:text-[40px]">
            <span aria-hidden="true" className="mr-1 font-display text-gold-deep">“</span>
            {t("gallery.closingQuote")}
            <span aria-hidden="true" className="ml-1 font-display text-gold-deep">”</span>
          </p>
          <HeartDivider width={320} className="mx-auto mt-3" />
        </div>
        <Laurel size={78} flip className="hidden shrink-0 sm:block" />
      </Reveal>
    </section>
  );
}
