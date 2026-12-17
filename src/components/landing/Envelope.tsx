"use client";

import { forwardRef } from "react";
import { brideFullName, groomFullName, wedding } from "@/data/wedding";
import { WaxSeal } from "@/components/shared/WaxSeal";
import { FloralSpray } from "@/components/shared/Blossoms";
import { HeartDivider } from "@/components/shared/Ornaments";
import { useT } from "@/i18n/useLanguage";

/**
 * The luxury envelope. All moving parts expose `data-*` hooks so the
 * landing page can choreograph the opening with Framer Motion's `useAnimate`:
 *   [data-env-flap]    – top flap (rotates open on the X axis), with
 *     [data-env-flap-outside] / [data-env-flap-lining] faces and
 *     [data-env-flap-shade], all driven by the angle (see LandingPage turnFlap)
 *   [data-env-ribbon]  – satin ribbon (slips away when the envelope opens)
 *   [data-env-seal]    – the glowing S&N wax seal button (toggles open / close)
 *   [data-env-letter]  – the letter that slides out
 */
interface EnvelopeProps {
  className?: string;
  /** Whether the envelope is currently open (drives the seal's label). */
  isOpen?: boolean;
  onSealClick?: () => void;
  sealDisabled?: boolean;
}

export const Envelope = forwardRef<HTMLDivElement, EnvelopeProps>(function Envelope(
  { className = "", isOpen = false, onSealClick, sealDisabled = false },
  ref,
) {
  const { t } = useT();
  return (
    <div ref={ref} className={`relative aspect-[1.5/1] w-full ${className}`} style={{ perspective: 1400 }}>
      {/* Back of the envelope */}
      <div className="absolute inset-0 rounded-[6px] paper-texture shadow-[0_30px_50px_-18px_color-mix(in_srgb,var(--ea-foreground-700,#5a321e)_55%,transparent),0_8px_18px_color-mix(in_srgb,var(--ea-foreground-700,#5a321e)_18%,transparent)]">
        <div className="absolute inset-[6px] rounded-[3px] border border-line/35" />
      </div>

      {/* Letter — hidden inside until the flap opens */}
      <div data-env-letter className="absolute inset-x-[6%] top-[5%] bottom-[8%] z-10 rounded-[4px] paper-texture shadow-[0_2px_10px_color-mix(in_srgb,var(--ea-primary-800,#785028)_20%,transparent)]">
        <div className="absolute inset-[5px] rounded-[2px] border border-line/50" />
        <div className="flex h-full flex-col items-center justify-start pt-[11%] text-center">
          {t("invitation.cordiallyInvited") && (
            <p className="font-display text-[clamp(7px,1.6vw,10px)] uppercase tracking-invite text-cocoa-soft">{t("invitation.cordiallyInvited")}</p>
          )}
          <p className="mt-1 font-script text-[clamp(18px,4.4vw,30px)] text-gold-deep">{t("invitation.weddingOf")}</p>
          <p className="font-display text-[clamp(12px,3vw,20px)] font-semibold italic leading-tight text-cocoa">
            <span className="block">{groomFullName}</span>
            <span className="block font-script text-[0.9em] font-normal not-italic text-gold-deep">&amp;</span>
            <span className="block">{brideFullName}</span>
          </p>
          <HeartDivider width={160} className="mt-1.5" />
        </div>
      </div>

      {/* Front pocket (covers the lower part of the letter) */}
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 z-20 h-full w-full drop-shadow-[0_-2px_4px_color-mix(in_srgb,var(--ea-primary-800,#785028)_12%,transparent)]">
        <defs>
          <linearGradient id="pocket" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--ea-background-200,#fbf3e7)" }} />
            <stop offset="1" style={{ stopColor: "var(--ea-background,#f2e3cd)" }} />
          </linearGradient>
          <linearGradient id="pocket-side" x1="0" x2="1">
            <stop offset="0" style={{ stopColor: "var(--ea-background,#f6eadb)" }} />
            <stop offset="1" style={{ stopColor: "var(--ea-background,#efdfc8)" }} />
          </linearGradient>
        </defs>
        <path d="M0 200 0 4 150 128Z" fill="url(#pocket-side)" />
        <path d="M300 200 300 4 150 128Z" fill="url(#pocket-side)" />
        <path d="M0 200 150 104 300 200Z" fill="url(#pocket)" />
        <path d="M0 200 150 104 300 200" fill="none" strokeWidth=".9" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
        <path d="M2 198 2 6M298 198 298 6M2 198H298" fill="none" strokeWidth="1.4" opacity=".8" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
        {/* embossed sprigs on the pocket (shadow copy underneath, see EMBOSS_SHADOW) */}
        {[true, false].map((shadow) => (
          <g
            key={String(shadow)}
            strokeWidth=".5"
            {...(shadow ? EMBOSS_SHADOW : { style: { fill: "var(--ea-background-300,#f9efdc)", stroke: "var(--ea-primary-300,#d8bb85)" } })}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse key={i} cx={248 + i * 7} cy={186 - i * 9} rx="5" ry="2" transform={`rotate(${-40 - i * 5} ${248 + i * 7} ${186 - i * 9})`} />
            ))}
          </g>
        ))}
      </svg>

      {/* Top flap */}
      <div
        data-env-flap
        className="absolute inset-x-0 top-0 z-30 h-[66%] origin-top"
      >
        {/* Inside of the flap (lining) — shown instead of the outside once the flap folds past 90° */}
        <svg
          data-env-flap-lining
          viewBox="0 0 300 132"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
          style={{ opacity: 0 }}
        >
          <defs>
            <linearGradient id="flap-inner" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--ea-background,#f1e0c6) 82%, var(--ea-foreground,#785032))" }} />
              <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--ea-background,#f1e0c6) 92%, var(--ea-foreground,#785032))" }} />
            </linearGradient>
          </defs>
          <path d="M0 0H300L162 126Q150 136 138 126Z" fill="url(#flap-inner)" />
          <path d="M3 2H297L161 124Q150 133 139 124Z" fill="none" strokeWidth="1" opacity=".6" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
        </svg>
        {/* Outside of the flap */}
        <svg
          data-env-flap-outside
          viewBox="0 0 300 132"
          preserveAspectRatio="none"
          className="relative h-full w-full overflow-visible drop-shadow-[0_6px_6px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_22%,transparent)]">
          <defs>
            <linearGradient id="flap" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--ea-card,#fffaf1)" }} />
              <stop offset=".7" style={{ stopColor: "var(--ea-background,#f8ecda)" }} />
              <stop offset="1" style={{ stopColor: "var(--ea-background,#f1e0c6)" }} />
            </linearGradient>
          </defs>
          <path d="M0 0H300L162 126Q150 136 138 126Z" fill="url(#flap)" />
          <path d="M3 2H297L161 124Q150 133 139 124Z" fill="none" stroke="url(#gold-metal-h)" strokeWidth="1.8" />
          {/* embossed gold leaf vines along both flap edges: a shadow copy, then the vines */}
          <FlapVines shadow />
          <FlapVines />
          {/* Shadow that deepens as the flap tilts back, so its triangle stays distinct from the letter */}
          <path data-env-flap-shade d="M0 0H300L162 126Q150 136 138 126Z" opacity="0" style={{ fill: "var(--ea-foreground,#785032)" }} />
        </svg>
      </div>

      {/* Ribbon + glowing wax seal */}
      <div className="absolute left-1/2 top-[64%] z-40 w-[80%] -translate-x-1/2 -translate-y-1/2">
        <svg data-env-ribbon viewBox="0 0 300 150" className="w-full overflow-visible drop-shadow-[0_4px_6px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_25%,transparent)]">
          {/* tails */}
          <path d="M140 80 60 150 82 150 152 88Z" fill="url(#satin)" strokeWidth=".7" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
          <path d="M160 80 250 150 226 150 148 88Z" fill="url(#satin)" strokeWidth=".7" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
          {/* loops */}
          <path d="M150 72C110 36 40 40 40 66c0 24 60 26 110 10Z" fill="url(#satin)" strokeWidth=".8" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
          <path d="M150 72C190 36 260 40 260 66c0 24-60 26-110 10Z" fill="url(#satin)" strokeWidth=".8" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
          <path d="M60 62c25-8 55-4 80 8M240 62c-25-8-55-4-80 8" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.4" />
          <path d="M70 72c20 4 50 2 70-2M230 72c-20 4-50 2-70-2" fill="none" strokeOpacity=".5" strokeWidth="1" style={{ stroke: "var(--ea-primary,#caa66a)" }} />
        </svg>
        <div className="absolute left-1/2 top-[48%] w-[29%] -translate-x-1/2 -translate-y-1/2">
          <button
            type="button"
            data-env-seal
            onClick={onSealClick}
            disabled={sealDisabled}
            aria-expanded={isOpen}
            aria-label={isOpen ? t("invitation.closeEnvelope") : t("invitation.openEnvelope")}
            className="group relative block w-full cursor-pointer rounded-full transition-transform duration-300 hover:scale-105 active:scale-95 disabled:cursor-default"
          >
            {/* bright golden halo — flickers like candlelight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[250%] w-[250%] rounded-full mix-blend-screen animate-seal-glow"
              style={{ background: "radial-gradient(circle, var(--ea-primary-50,#fff4c8) 0%, rgba(255,216,120,.85) 24%, rgba(255,190,80,.38) 44%, rgba(255,175,60,.12) 58%, rgba(255,170,60,0) 70%)" }}
            />
            {/* warm rim light hugging the wax */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[2%] rounded-full animate-seal-rim"
              style={{ boxShadow: "0 0 0 2px color-mix(in srgb,var(--ea-primary-200,#ffe296) 85%,transparent), 0 0 16px 6px rgba(255,214,120,.95), 0 0 40px 14px rgba(255,190,80,.6), inset 0 0 12px 3px color-mix(in srgb,var(--ea-primary-200,#ffe6a0) 70%,transparent)" }}
            />
            <WaxSeal size={200} className="relative h-auto w-full drop-shadow-[0_0_8px_color-mix(in_srgb,var(--ea-primary-200,#ffe296)_95%,transparent)]" />
            {/* sparkle sweep across the seal */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
              <span className="absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-[var(--ea-primary-50,#fff3cf)]/60 to-transparent" />
            </span>
          </button>
        </div>
      </div>

      {/* Florals tucked at the front-left corner */}
      <FloralSpray width={260} className="absolute -bottom-[12%] -left-[10%] z-40 h-auto w-[52%] animate-sway" />
    </div>
  );
});

/*
 * The "embossed" look is a hand-drawn shadow: a copy of the shapes nudged 0.6 units
 * down in deep gold at about half opacity, drawn underneath. (An SVG feDropShadow
 * filter did this before, but phones smeared filtered shapes into vertical streaks
 * while the envelope floats, until the page was scrolled.)
 */
const EMBOSS_SHADOW = {
  transform: "translate(0 .6)",
  opacity: 0.5,
  style: { fill: "var(--ea-primary-700,#8a6430)", stroke: "var(--ea-primary-700,#8a6430)" },
} as const;

/**
 * Small leaf pairs along both flap edges, computed once (left edge; the right
 * edge is its mirror image). Each pair grows from one point on the vine and
 * opens upward like a "V" (the couple's choice), its two leaves tilted 25°
 * either side of straight up.
 */
const FLAP_LEAVES = Array.from({ length: 7 }, (_, k) => {
  const t = (2 * k) / 13;
  // Point on the vine (the quadratic curve M22 14 Q58 44 118 104 drawn below).
  const bx = (1 - t) ** 2 * 22 + 2 * (1 - t) * t * 58 + t ** 2 * 118;
  const by = (1 - t) ** 2 * 14 + 2 * (1 - t) * t * 44 + t ** 2 * 104 - 0.6;
  const size = 3.4 - t * 1.2;
  return [-115, -65].map((ang) => {
    const rad = (ang * Math.PI) / 180;
    // Centre each leaf one half-length from the base, so the pair meets at the vine.
    return { cx: +(bx + Math.cos(rad) * size).toFixed(2), cy: +(by + Math.sin(rad) * size).toFixed(2), ang, size };
  });
}).flat();

/** The flap's fine vines with leaves and the flourish near its tip; `shadow` draws the emboss shadow copy. */
function FlapVines({ shadow = false }: { shadow?: boolean }) {
  const line = shadow ? undefined : { stroke: "var(--ea-primary-300,#d6b678)" };
  const leaf = shadow ? undefined : { fill: "var(--ea-primary-100,#f1dfb6)", stroke: "var(--ea-primary,#c9a063)" };
  return (
    <g {...(shadow ? EMBOSS_SHADOW : {})}>
      <path d="M22 14Q58 44 118 104M278 14Q242 44 182 104" fill="none" strokeWidth=".6" style={line} />
      {FLAP_LEAVES.map(({ cx, cy, ang, size }, i) => (
        <g key={i} strokeWidth=".35" style={leaf}>
          <ellipse cx={cx} cy={cy} rx={size} ry={size * 0.38} transform={`rotate(${ang} ${cx} ${cy})`} />
          <ellipse cx={300 - cx} cy={cy} rx={size} ry={size * 0.38} transform={`rotate(${-ang} ${300 - cx} ${cy})`} />
        </g>
      ))}
      <path d="M138 112c-6-6-14-6-18 0M162 112c6-6 14-6 18 0" fill="none" strokeWidth=".6" style={line} />
    </g>
  );
}
