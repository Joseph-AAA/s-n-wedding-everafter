"use client";

import { wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";

/** Small "Invitation crafted by Crown & Seal Studio — Create yours ↗" line under the footer logo. */
export function StudioCredit() {
  const { t } = useT();
  return (
    <p className="relative mt-6 px-6 text-center text-[12.5px] leading-relaxed text-cocoa-soft sm:text-[13px]">
      {t("common.studioCredit", { studio: wedding.studio.name })}
      <br />
      <a
        href={wedding.studio.url}
        target="_blank"
        rel="noopener"
        className="mt-1 inline-block whitespace-nowrap underline decoration-[color:var(--ea-primary-600,#b88a4c)] decoration-1 underline-offset-4 transition-colors hover:text-[color:var(--ea-primary-600,#b88a4c)]"
      >
        {t("common.studioCreditCta")} ↗
      </a>
    </p>
  );
}
