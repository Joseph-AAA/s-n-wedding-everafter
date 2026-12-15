"use client";

import { motion } from "framer-motion";
import { useMusic } from "./MusicProvider";
import { MusicIcon, WavesIcon } from "./Icons";
import { useT } from "@/i18n/useLanguage";

interface MusicToggleProps {
  /** "light" for dark/dusk backgrounds (landing), "dark" for cream backgrounds. */
  tone?: "light" | "dark";
  compact?: boolean;
}

export function MusicToggle({ tone = "light", compact = false }: MusicToggleProps) {
  // Show what is actually audible: "Music Off" while the browser is still blocking sound.
  const { isPlaying, toggle } = useMusic();
  const { t } = useT();
  const colors =
    tone === "light"
      ? "border-white/60 text-white hover:bg-white/15 shadow-[0_0_18px_color-mix(in_srgb,var(--ea-primary-100,#ffe6be)_25%,transparent)]"
      : "border-line/60 text-cocoa hover:bg-white/50 shadow-[0_2px_12px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_15%,transparent)]";

  return (
    <button
      type="button"
      data-music-toggle
      onClick={toggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? t("common.turnMusicOff") : t("common.turnMusicOn")}
      className={`group relative inline-flex items-center gap-2 rounded-full border bg-white/5 backdrop-blur-sm transition-all duration-300 ${colors} ${
        compact ? "h-10 w-10 justify-center" : "h-10 px-4"
      }`}
    >
      <motion.span
        animate={isPlaying ? { rotate: [0, -8, 8, 0] } : { rotate: 0 }}
        transition={isPlaying ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : {}}
        className="inline-flex"
      >
        <MusicIcon size={17} />
      </motion.span>
      {!compact && (
        <>
          <span className="whitespace-nowrap font-display text-[15px] font-medium tracking-wide">
            {isPlaying ? t("common.musicOn") : t("common.musicOff")}
          </span>
          <WavesIcon size={16} muted={!isPlaying} className={isPlaying ? "animate-twinkle" : "opacity-70"} />
        </>
      )}
    </button>
  );
}
