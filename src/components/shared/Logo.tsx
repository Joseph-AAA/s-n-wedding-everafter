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

/** Crown & Seal Studio wordmark: "Crown & Seal" with a small crown above the ampersand. */
export function Logo({ tone = "light", size = "md", showSubtitle = true, showTagline = false, className = "" }: LogoProps) {
  const { t, locale } = useT();
  const [first, second] = wedding.studio.wordmark;
  // Light tone sits on the coloured hero: cream words, gold ampersand (the logo's "light" version).
  // Dark tone sits on pale backgrounds: cocoa words, deeper gold ampersand.
  const words = tone === "light" ? "" : "text-cocoa-gradient";
  const wordsStyle = tone === "light" ? { color: "var(--ea-card,#fff8ec)" } : undefined;
  const amp = tone === "light" ? "text-gold-gradient" : "";
  const ampStyle = tone === "light" ? undefined : { color: "var(--ea-primary-600,#b88a4c)" };
  const gold = tone === "light" ? "var(--ea-border-200,#f0d29a)" : "var(--ea-primary-600,#b88a4c)";
  const shadow =
    tone === "light"
      ? "drop-shadow-[0_1px_3px_color-mix(in_srgb,var(--ea-heading-600,#46231e)_55%,transparent)]"
      : "drop-shadow-[0_1px_1px_color-mix(in_srgb,var(--ea-heading-700,#3c1e0a)_20%,transparent)]";
  const sub = tone === "light" ? "text-white/95 drop-shadow-[0_1px_2px_color-mix(in_srgb,var(--ea-heading-600,#462328)_55%,transparent)]" : "text-cocoa-soft";
  const sizes = {
    sm: { word: "text-[22px]", amp: "text-[28px]", sub: "text-[8px]" },
    md: { word: "text-[28px] sm:text-[30px]", amp: "text-[36px] sm:text-[38px]", sub: "text-[9px]" },
    lg: { word: "text-[34px] sm:text-[38px]", amp: "text-[44px] sm:text-[48px]", sub: "text-[10px]" },
  }[size];

  return (
    <div className={`flex flex-col items-center leading-none ${className}`}>
      <div
        className={`flex items-baseline gap-[0.18em] font-display ${sizes.word} font-medium tracking-[0.01em] ${shadow}`}
        role="img"
        aria-label={wedding.studio.name}
      >
        <span className={words} style={wordsStyle} aria-hidden="true">{first}</span>
        <span className={`relative ${sizes.amp} font-semibold italic ${amp}`} style={ampStyle} aria-hidden="true">
          &amp;
          <svg
            viewBox="0 0 64 44"
            className="absolute left-1/2 top-[-0.2em] h-[0.3em] w-[0.44em] -translate-x-1/2"
            style={{ fill: gold }}
            aria-hidden="true"
          >
            <path d="M8 34 L5 12 L19 22 L32 6 L45 22 L59 12 L56 34 Z" />
            <rect x="8" y="37" width="48" height="4" rx="2" />
            <circle cx="5" cy="9" r="3" />
            <circle cx="32" cy="3.5" r="3" />
            <circle cx="59" cy="9" r="3" />
          </svg>
        </span>
        <span className={words} style={wordsStyle} aria-hidden="true">{second}</span>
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
