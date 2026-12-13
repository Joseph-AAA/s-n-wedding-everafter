"use client";

import { forwardRef } from "react";
import { brideFullName, groomFullName, wedding } from "@/data/wedding";
import { WaxSeal } from "@/components/shared/WaxSeal";
import { FloralSpray } from "@/components/shared/Blossoms";
import { HeartDivider } from "@/components/shared/Ornaments";

/**
 * The luxury envelope. All moving parts expose `data-*` hooks so the
 * landing page can choreograph the opening with Framer Motion's `useAnimate`:
 *   [data-env-flap]    – top flap (rotates open on the X axis)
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
  return (
    <div ref={ref} className={`relative aspect-[1.5/1] w-full ${className}`} style={{ perspective: 1400 }}>
      {/* Back of the envelope */}
      <div className="absolute inset-0 rounded-[6px] paper-texture shadow-[0_30px_50px_-18px_rgba(90,50,30,.55),0_8px_18px_rgba(90,50,30,.18)]">
        <div className="absolute inset-[6px] rounded-[3px] border border-gold/35" />
      </div>

      {/* Letter — hidden inside until the flap opens */}
      <div data-env-letter className="absolute inset-x-[6%] top-[5%] bottom-[8%] z-10 rounded-[4px] paper-texture shadow-[0_2px_10px_rgba(120,80,40,.2)]">
        <div className="absolute inset-[5px] rounded-[2px] border border-gold/50" />
        <div className="flex h-full flex-col items-center justify-start pt-[7%] text-center">
          <p className="font-display text-[clamp(7px,1.6vw,10px)] uppercase tracking-invite text-cocoa-soft">{wedding.copy.cordiallyInvited}</p>
          <p className="mt-1 font-script text-[clamp(18px,4.4vw,30px)] text-gold-deep">{wedding.copy.weddingOf}</p>
          <p className="font-display text-[clamp(12px,3vw,20px)] font-semibold italic leading-tight text-cocoa">
            <span className="block">{groomFullName}</span>
            <span className="block font-script text-[0.9em] font-normal not-italic text-gold-deep">&amp;</span>
            <span className="block">{brideFullName}</span>
          </p>
          <HeartDivider width={160} className="mt-1.5" />
        </div>
      </div>

      {/* Front pocket (covers the lower part of the letter) */}
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 z-20 h-full w-full drop-shadow-[0_-2px_4px_rgba(120,80,40,.12)]">
        <defs>
          <linearGradient id="pocket" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fbf3e7" />
            <stop offset="1" stopColor="#f2e3cd" />
          </linearGradient>
          <linearGradient id="pocket-side" x1="0" x2="1">
            <stop offset="0" stopColor="#f6eadb" />
            <stop offset="1" stopColor="#efdfc8" />
          </linearGradient>
        </defs>
        <path d="M0 200 0 4 150 128Z" fill="url(#pocket-side)" />
        <path d="M300 200 300 4 150 128Z" fill="url(#pocket-side)" />
        <path d="M0 200 150 104 300 200Z" fill="url(#pocket)" />
        <path d="M0 200 150 104 300 200" fill="none" stroke="#c9a063" strokeWidth=".9" />
        <path d="M2 198 2 6M298 198 298 6M2 198H298" fill="none" stroke="#c9a063" strokeWidth="1.4" opacity=".8" />
        {/* embossed sprigs on the pocket */}
        <g filter="url(#emboss)" fill="#f9efdc" stroke="#d8bb85" strokeWidth=".5">
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={248 + i * 7} cy={186 - i * 9} rx="5" ry="2" transform={`rotate(${-40 - i * 5} ${248 + i * 7} ${186 - i * 9})`} />
          ))}
        </g>
      </svg>

      {/* Top flap */}
      <div
        data-env-flap
        className="absolute inset-x-0 top-0 z-30 h-[66%] origin-top"
        style={{ transformStyle: "preserve-3d", backfaceVisibility: "visible" }}
      >
        <svg viewBox="0 0 300 132" preserveAspectRatio="none" className="h-full w-full overflow-visible drop-shadow-[0_6px_6px_rgba(110,70,40,.22)]">
          <defs>
            <linearGradient id="flap" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fffaf1" />
              <stop offset=".7" stopColor="#f8ecda" />
              <stop offset="1" stopColor="#f1e0c6" />
            </linearGradient>
          </defs>
          <path d="M0 0H300L162 126Q150 136 138 126Z" fill="url(#flap)" />
          <path d="M3 2H297L161 124Q150 133 139 124Z" fill="none" stroke="url(#gold-metal-h)" strokeWidth="1.8" />
          {/* embossed gold leaf vines along both flap edges */}
          {/* embossed sprigs: a fine vine with small alternating leaves */}
          <g filter="url(#emboss)">
            <path d="M22 14Q58 44 118 104M278 14Q242 44 182 104" fill="none" stroke="#d6b678" strokeWidth=".6" />
            {Array.from({ length: 14 }, (_, i) => {
              const t = i / 13;
              const lx = +(22 + t * 96).toFixed(2);
              const ly = +(14 + t * 90 - Math.sin(t * Math.PI) * 6).toFixed(2);
              const up = i % 2 === 0;
              const ang = up ? -78 : 12;
              const ox = up ? 2 : 5;
              const oy = up ? -4 : 1;
              const size = 3.4 - t * 1.2;
              return (
                <g key={i} fill="#f1dfb6" stroke="#c9a063" strokeWidth=".35">
                  <ellipse cx={lx + ox} cy={ly + oy} rx={size} ry={size * 0.38} transform={`rotate(${ang} ${lx + ox} ${ly + oy})`} />
                  <ellipse cx={300 - lx - ox} cy={ly + oy} rx={size} ry={size * 0.38} transform={`rotate(${-ang} ${300 - lx - ox} ${ly + oy})`} />
                </g>
              );
            })}
            {/* little flourish near the tip */}
            <path d="M138 112c-6-6-14-6-18 0M162 112c6-6 14-6 18 0" fill="none" stroke="#d6b678" strokeWidth=".6" />
          </g>
        </svg>
      </div>

      {/* Ribbon + glowing wax seal */}
      <div className="absolute left-1/2 top-[64%] z-40 w-[80%] -translate-x-1/2 -translate-y-1/2">
        <svg data-env-ribbon viewBox="0 0 300 150" className="w-full overflow-visible drop-shadow-[0_4px_6px_rgba(110,70,40,.25)]">
          {/* tails */}
          <path d="M140 80 60 150 82 150 152 88Z" fill="url(#satin)" stroke="#d9bf8f" strokeWidth=".7" />
          <path d="M160 80 250 150 226 150 148 88Z" fill="url(#satin)" stroke="#d9bf8f" strokeWidth=".7" />
          {/* loops */}
          <path d="M150 72C110 36 40 40 40 66c0 24 60 26 110 10Z" fill="url(#satin)" stroke="#d9bf8f" strokeWidth=".8" />
          <path d="M150 72C190 36 260 40 260 66c0 24-60 26-110 10Z" fill="url(#satin)" stroke="#d9bf8f" strokeWidth=".8" />
          <path d="M60 62c25-8 55-4 80 8M240 62c-25-8-55-4-80 8" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.4" />
          <path d="M70 72c20 4 50 2 70-2M230 72c-20 4-50 2-70-2" fill="none" stroke="#caa66a" strokeOpacity=".5" strokeWidth="1" />
        </svg>
        <div className="absolute left-1/2 top-[48%] w-[29%] -translate-x-1/2 -translate-y-1/2">
          <button
            type="button"
            data-env-seal
            onClick={onSealClick}
            disabled={sealDisabled}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close the envelope" : "Open the envelope"}
            className="group relative block w-full cursor-pointer rounded-full transition-transform duration-300 hover:scale-105 active:scale-95 disabled:cursor-wait"
          >
            {/* bright golden halo — flickers like candlelight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[250%] w-[250%] rounded-full mix-blend-screen animate-seal-glow"
              style={{ background: "radial-gradient(circle, rgba(255,244,200,1) 0%, rgba(255,216,120,.85) 24%, rgba(255,190,80,.38) 44%, rgba(255,175,60,.12) 58%, rgba(255,170,60,0) 70%)" }}
            />
            {/* warm rim light hugging the wax */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[2%] rounded-full animate-seal-rim"
              style={{ boxShadow: "0 0 0 2px rgba(255,226,150,.85), 0 0 16px 6px rgba(255,214,120,.95), 0 0 40px 14px rgba(255,190,80,.6), inset 0 0 12px 3px rgba(255,230,160,.7)" }}
            />
            <WaxSeal size={200} className="relative h-auto w-full drop-shadow-[0_0_8px_rgba(255,226,150,.95)]" />
            {/* sparkle sweep across the seal */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
              <span className="absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-[#fff3cf]/60 to-transparent" />
            </span>
          </button>
        </div>
      </div>

      {/* Florals tucked at the front-left corner */}
      <FloralSpray width={260} className="absolute -bottom-[12%] -left-[10%] z-40 h-auto w-[52%] animate-sway" />
    </div>
  );
});
