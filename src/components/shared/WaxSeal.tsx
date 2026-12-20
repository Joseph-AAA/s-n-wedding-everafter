"use client";

import { wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";

/** Copper wax seal with laurel ring and the couple's monogram. */
export function WaxSeal({ size = 120, className = "" }: { size?: number; className?: string }) {
  const { first, second, divider } = wedding.couple.monogram;
  const { t } = useT();
  // irregular, melted wax outline
  const blob = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = 47 + Math.sin(i * 2.7) * 1.8 + Math.cos(i * 1.3) * 1.4;
    return `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");

  const leaves = Array.from({ length: 18 }, (_, i) => {
    const side = i < 9 ? -1 : 1;
    const k = i % 9;
    const a = Math.PI / 2 + side * (0.35 + k * 0.29);
    return { x: +(50 + Math.cos(a) * 30).toFixed(2), y: +(50 + Math.sin(a) * 30).toFixed(2), r: +((a * 180) / Math.PI + (side > 0 ? 70 : 110)).toFixed(2) };
  });

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label={t("common.waxSeal", { first, second })}>
      <polygon points={blob} fill="url(#wax-copper)" filter="url(#soft-shadow)" />
      <circle cx="50" cy="50" r="38.5" fill="none" strokeOpacity=".45" strokeWidth="2.2" style={{ stroke: "var(--ea-accent-800,#6d3318)" }} />
      <circle cx="50" cy="50" r="37" fill="url(#wax-inner)" />
      <circle cx="50" cy="50" r="37" fill="none" strokeOpacity=".35" strokeWidth=".8" style={{ stroke: "var(--ea-primary-300,#f0b98a)" }} />
      {leaves.map((l, i) => (
        <ellipse key={i} cx={l.x} cy={l.y} rx="3.6" ry="1.4" opacity=".7" transform={`rotate(${l.r} ${l.x} ${l.y})`} style={{ fill: "var(--ea-primary-300,#f1c08f)" }} />
      ))}
      {divider === "cross" ? (
        <g style={{ fill: "var(--ea-primary-100,#ffe1bb)", stroke: "var(--ea-accent-800,#5e2a12)", fontFamily: "var(--font-cormorant), serif", fontStyle: "italic", fontWeight: 600 }}>
          <text x="33" y="61" textAnchor="middle" fontSize="28" strokeOpacity=".45" strokeWidth=".5">
            {first}
          </text>
          {/* the cross between the letters, raised like on the printed card */}
          <path d="M48.7 31.5h2.6v28h-2.6zM43.6 38.6h12.8v2.5H43.6z" strokeOpacity=".4" strokeWidth=".4" style={{ fill: "var(--ea-primary-50,#ffefcf)" }} />
          <text x="67" y="61" textAnchor="middle" fontSize="28" strokeOpacity=".45" strokeWidth=".5">
            {second}
          </text>
        </g>
      ) : (
        <text
          x="50"
          y="60"
          textAnchor="middle"
          style={{ fill: "var(--ea-primary-100,#ffe1bb)", stroke: "var(--ea-accent-800,#5e2a12)", fontFamily: "var(--font-cormorant), serif", fontStyle: "italic", fontWeight: 600 }}
          fontSize="30"
          strokeOpacity=".45"
          strokeWidth=".5"
          letterSpacing="-1"
        >
          {first}
          <tspan fontSize="22" dy="-4" dx="0" style={{ fill: "var(--ea-primary-50,#ffefcf)", fontFamily: "var(--font-pinyon), cursive", fontStyle: "normal", fontWeight: 400 }}>
            &amp;
          </tspan>
          <tspan dy="4" dx="0">{second}</tspan>
        </text>
      )}
      {/* glossy highlight */}
      <ellipse cx="36" cy="28" rx="16" ry="7" fill="#fff" opacity=".14" transform="rotate(-28 36 28)" />
    </svg>
  );
}
