"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
  const reduce = useReducedMotion();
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
      {/* Playing: a soft ring spreads from the round button, like sound */}
      {compact && isPlaying && !reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full border border-current"
          initial={{ opacity: 0, scale: 1 }}
          animate={{ opacity: [0, 0.45, 0], scale: [1, 1.12, 1.32] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <motion.span
        animate={isPlaying ? { rotate: [0, -8, 8, 0] } : { rotate: 0 }}
        transition={isPlaying ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : {}}
        className="inline-flex"
      >
        <NoteIcon silent={!isPlaying} />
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

/** The note; while silent it fades a little and a fine line is drawn across, between the two note heads so it stays readable. */
function NoteIcon({ silent }: { silent: boolean }) {
  const gap = useId();
  const line = { initial: false, animate: { pathLength: silent ? 1 : 0, opacity: silent ? 1 : 0 }, transition: { duration: 0.35, ease: "easeInOut", opacity: { duration: 0.1, delay: silent ? 0 : 0.25 } } } as const;
  return (
    <svg width={20} height={20} viewBox="-0.7 0.7 24 24" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden data-muted={silent || undefined}>
      <mask id={gap} maskUnits="userSpaceOnUse" x="-1" y="0" width="26" height="26">
        <path d="M-1 0H25V26H-1Z" fill="#fff" stroke="none" />
        <motion.path d="M3.2 7 17 20.8" stroke="#000" strokeWidth={3} {...line} />
      </mask>
      <g mask={`url(#${gap})`} className={`transition-opacity duration-300 ${silent ? "opacity-75" : ""}`}>
        <MusicIcon size={20} x={2} y={2} width={20} height={20} />
      </g>
      <motion.path d="M3.2 7 17 20.8" strokeWidth={1.3} {...line} />
    </svg>
  );
}
