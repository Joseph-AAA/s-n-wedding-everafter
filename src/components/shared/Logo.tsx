"use client";

import { wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";

interface LogoProps {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  showTagline?: boolean;
  className?: string;
}

/** EverAfter Studio wordmark with the looping heart flourish. */
export function Logo({ tone = "light", size = "md", showSubtitle = true, showTagline = false, className = "" }: LogoProps) {
  const { t, locale } = useT();
  const text = tone === "light" ? "text-gold-gradient" : "text-cocoa-gradient";
  const stroke = tone === "light" ? "var(--ea-border-200,#f3d9a4)" : "var(--ea-primary-600,#b88a4c)";
  const sub = tone === "light" ? "text-white/95 drop-shadow-[0_1px_2px_color-mix(in_srgb,var(--ea-heading-600,#462328)_55%,transparent)]" : "text-cocoa-soft";
  const sizes = {
    sm: { word: "text-[22px]", heart: 26, sub: "text-[8px]" },
    md: { word: "text-[28px] sm:text-[30px]", heart: 32, sub: "text-[9px]" },
    lg: { word: "text-[34px] sm:text-[38px]", heart: 42, sub: "text-[10px]" },
  }[size];

  return (
    <div className={`flex flex-col items-center leading-none ${className}`}>
      <div className="relative">
        <svg
          width={sizes.heart}
          height={sizes.heart * 0.8}
          viewBox="0 0 40 32"
          className="absolute left-1/2 -top-[0.62em] -translate-x-1/2 drop-shadow-[0_1px_2px_color-mix(in_srgb,var(--ea-heading,#50280a)_25%,transparent)]"
          aria-hidden="true"
        >
          <path
            d="M20 29C8 21 3 15 4.5 9.2 6 3.4 13.6 2 17.2 6.4 18.6 8 19.4 9.6 20 11c.6-1.4 1.4-3 2.8-4.6C26.4 2 34 3.4 35.5 9.2 37 15 32 21 20 29Zm0 0c-2 2-5 2.6-7.5 2"
            fill="none"
           
            strokeWidth="1.4"
            strokeLinecap="round" style={{ stroke }} />
        </svg>
        <span className={`font-display ${sizes.word} font-medium tracking-[0.01em] ${text} ${tone === "light" ? "drop-shadow-[0_1px_3px_color-mix(in_srgb,var(--ea-heading-600,#46231e)_55%,transparent)]" : "drop-shadow-[0_1px_1px_color-mix(in_srgb,var(--ea-heading-700,#3c1e0a)_20%,transparent)]"}`}>
          {wedding.studio.name}
        </span>
      </div>
      {showSubtitle && (
        <span
          className={`font-display uppercase ${sizes.sub} tracking-[0.35em] ${sub} ${
            // Burmese glyphs have a tall line box, which pushed the subtitle down to the header's edge.
            locale === "my" ? "-mt-0.5 leading-[1.3]" : "mt-1.5"
          }`}
        >
          {t("common.studioSubtitle")}
        </span>
      )}
      {showTagline && (
        <span className={`mt-2.5 font-display uppercase text-[10px] sm:text-[11px] tracking-[0.3em] ${sub}`}>
          {t("common.studioTagline")}
        </span>
      )}
    </div>
  );
}
