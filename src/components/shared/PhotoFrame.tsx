"use client";

import Image from "next/image";
import { useT } from "@/i18n/useLanguage";
import type { PhotoPlaceholder, WeddingPhoto } from "@/data/wedding";
import { BlossomG, LeafG } from "./Blossoms";

/**
 * Shows a configured photo, or — until real photos are supplied — a soft,
 * on-brand illustrated placeholder so the layout still feels finished.
 */
export function PhotoFrame({
  photo,
  sizes = "(max-width: 768px) 80vw, 25vw",
  className = "",
  style,
  priority = false,
}: {
  photo: WeddingPhoto;
  sizes?: string;
  className?: string;
  style?: React.CSSProperties;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={style}>
      {photo.src ? (
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className="object-cover" style={photo.position ? { objectPosition: photo.position } : undefined} />
      ) : (
        <PlaceholderArt kind={photo.placeholder} label={photo.alt} />
      )}
    </div>
  );
}

const backgrounds: Record<PhotoPlaceholder, string> = {
  couple: "linear-gradient(180deg,var(--ea-accent-200,#e9c3b4) 0%,var(--ea-background,#f3d8c4) 45%,var(--ea-background-600,#e7cbb8) 100%)",
  bouquet: "linear-gradient(160deg,var(--ea-background-300,#f7e8e6) 0%,var(--ea-card-600,#f1d5d3) 60%,var(--ea-secondary-300,#e9c4c3) 100%)",
  landscape: "linear-gradient(180deg,var(--ea-background,#f1d8c0) 0%,var(--ea-background,#f7e4cc) 40%,#c9cfa4 75%,#a9b789 100%)",
  rings: "linear-gradient(160deg,#fbf3ee 0%,var(--ea-background,#f3e3dc) 60%,var(--ea-card-600,#ebd2ca) 100%)",
  families: "linear-gradient(180deg,var(--ea-background,#f6e3d6) 0%,var(--ea-background-300,#f8ebe0) 50%,var(--ea-background,#efd9cc) 100%)",
  portrait: "radial-gradient(circle at 50% 30%,var(--ea-background-200,#fff3e4) 0%,var(--ea-background,#f3dccd) 55%,var(--ea-primary-200,#e7c6b6) 100%)",
};

function PlaceholderArt({ kind, label }: { kind: PhotoPlaceholder; label: string }) {
  const { t } = useT();
  return (
    <div className="absolute inset-0" style={{ background: backgrounds[kind] }} role="img" aria-label={t("common.photoComingSoonLabel", { label })}>
      <svg viewBox="0 0 200 150" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        {kind === "couple" && (
          <g>
            <circle cx="60" cy="40" r="38" opacity=".7" style={{ fill: "var(--ea-background-300,#fff3dc)" }} />
            <path d="M0 110 40 85l40 18 50-28 70 30v45H0Z" opacity=".5" style={{ fill: "var(--ea-accent-200,#d7b0a6)" }} />
            {/* soft couple silhouette */}
            <g opacity=".5">
              <ellipse cx="90" cy="60" rx="10" ry="11.5" style={{ fill: "var(--ea-accent-600,#9b6b58)" }} />
              <path d="M70 150c-1-28 3-50 12-62 5-4 12-4 17 0 9 12 11 34 10 62Z" style={{ fill: "var(--ea-accent-600,#9b6b58)" }} />
              <ellipse cx="111" cy="66" rx="9" ry="10.5" style={{ fill: "var(--ea-accent-300,#b98474)" }} />
              <path d="M101 80c3-3 13-4 18 0 12 10 22 40 30 70H96c0-26 0-56 5-70Z" style={{ fill: "var(--ea-background-300,#f6ece6)" }} />
              <path d="M104 58c4-8 14-8 17 2 3 12-2 22-8 30-2-12-6-22-9-32Z" fill="#fff" opacity=".85" />
            </g>
            <BlossomG x={168} y={30} size={26} tone="white" />
            <BlossomG x={184} y={48} size={18} tone="pink" />
          </g>
        )}
        {kind === "bouquet" && (
          <g>
            <path d="M92 140 100 96l8 44" stroke="#7d8f5f" strokeWidth="3" fill="none" />
            <path d="M88 108c8 6 16 6 24 0l-4 14H92Z" style={{ fill: "var(--ea-background-300,#f6ecdc)" }} />
            {[
              [100, 62, 46, "white"], [74, 72, 38, "pink"], [126, 72, 38, "blush"], [86, 46, 32, "pink"], [116, 46, 32, "white"],
              [62, 52, 26, "white"], [140, 52, 26, "pink"], [100, 34, 28, "blush"],
            ].map(([x, y, s, t], i) => (
              <BlossomG key={i} x={x as number} y={y as number} size={s as number} rotate={i * 40} tone={t as "pink" | "white" | "blush"} />
            ))}
            <LeafG x={60} y={84} size={22} rotate={160} />
            <LeafG x={140} y={84} size={22} rotate={20} />
          </g>
        )}
        {kind === "landscape" && (
          <g>
            <circle cx="150" cy="56" r="26" opacity=".8" style={{ fill: "var(--ea-background-300,#fff4dc)" }} />
            <path d="M0 90 40 70l40 16 40-22 40 20 40-12v78H0Z" opacity=".45" style={{ fill: "var(--ea-foreground-200,#b5a49b)" }} />
            <path d="M0 110c40-10 80-6 120 0s60 4 80-2v42H0Z" fill="#9cad7c" opacity=".7" />
            <g fill="none" strokeWidth="1.3" strokeLinecap="round" opacity=".7" style={{ stroke: "var(--ea-foreground,#6e5040)" }}>
              <circle cx="92" cy="86" r="5" />
              <path d="M86 128c0-18 3-30 6-34 4 4 8 16 10 34" />
              <circle cx="110" cy="84" r="5" />
              <path d="M106 128v-36h8v36M100 100l6-4" />
            </g>
          </g>
        )}
        {kind === "families" && (
          <g>
            <circle cx="100" cy="62" r="52" opacity=".7" style={{ fill: "var(--ea-card,#fff6e6)" }} />
            <ellipse cx="100" cy="138" rx="80" ry="10" opacity=".6" style={{ fill: "var(--ea-background-600,#e3c6b8)" }} />
            {/* trunk and branches */}
            <g fill="none" strokeLinecap="round" style={{ stroke: "var(--ea-accent-600,#8b6450)" }}>
              <path d="M100 140c-2-20 2-38 0-56" strokeWidth="6" />
              <path d="M100 96c-12-8-26-12-40-26M100 92c14-10 28-14 42-30M99 80c-4-14-2-26 2-40M100 104c-20 0-34 4-48 0M101 102c18-2 32 2 48-2" strokeWidth="2.6" />
            </g>
            {[
              [60, 70, 26, "pink"], [142, 62, 28, "white"], [101, 40, 30, "blush"], [52, 104, 22, "white"], [150, 100, 22, "pink"],
              [80, 54, 20, "white"], [122, 46, 20, "pink"], [70, 88, 16, "blush"], [130, 84, 16, "white"],
            ].map(([x, y, s, t], i) => (
              <BlossomG key={i} x={x as number} y={y as number} size={s as number} rotate={i * 37} tone={t as "pink" | "white" | "blush"} />
            ))}
            <LeafG x={84} y={74} size={14} rotate={200} />
            <LeafG x={116} y={70} size={14} rotate={-30} />
            {/* two entwined hearts on the trunk */}
            <g fill="none" stroke="url(#gold-metal)" strokeWidth="2.2">
              <path d="M92 122c-7-4.5-10-8-9.2-11.5.8-3.6 5.6-4.4 9.2-1 3.6-3.4 8.4-2.6 9.2 1 .8 3.5-2.2 7-9.2 11.5Z" />
              <path d="M108 122c-7-4.5-10-8-9.2-11.5.8-3.6 5.6-4.4 9.2-1 3.6-3.4 8.4-2.6 9.2 1 .8 3.5-2.2 7-9.2 11.5Z" />
            </g>
          </g>
        )}
        {kind === "portrait" && (
          <g>
            {/* soft head-and-shoulders silhouette */}
            <g opacity=".42" style={{ fill: "var(--ea-accent-600,#9b6b58)" }}>
              <ellipse cx="100" cy="62" rx="19" ry="22" />
              <path d="M52 150c2-30 20-50 48-50s46 20 48 50Z" />
            </g>
            <BlossomG x={160} y={30} size={24} tone="white" />
            <BlossomG x={40} y={36} size={18} tone="pink" />
          </g>
        )}
        {kind === "rings" && (
          <g>
            <ellipse cx="100" cy="112" rx="70" ry="14" opacity=".6" style={{ fill: "var(--ea-card-600,#e8cfc4)" }} />
            <ellipse cx="86" cy="86" rx="26" ry="24" fill="none" stroke="url(#gold-metal)" strokeWidth="7" />
            <ellipse cx="118" cy="90" rx="24" ry="22" fill="none" stroke="url(#gold-metal-h)" strokeWidth="6" />
            <path d="M68 70c6-8 14-10 22-8" stroke="#fff" strokeOpacity=".7" strokeWidth="2" fill="none" />
            <BlossomG x={160} y={40} size={34} tone="white" />
            <BlossomG x={38} y={42} size={22} tone="pink" />
          </g>
        )}
      </svg>
      <span className={`absolute ${kind === "portrait" ? "bottom-[22%]" : "bottom-2"} left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/60 px-2.5 py-0.5 font-display text-[11px] italic text-cocoa-soft backdrop-blur-sm`}>
        {t("common.photoComingSoon")}
      </span>
    </div>
  );
}
