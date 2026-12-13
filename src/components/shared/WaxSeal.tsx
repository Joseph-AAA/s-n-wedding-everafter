import { wedding } from "@/data/wedding";

/** Copper wax seal with laurel ring and the couple's monogram. */
export function WaxSeal({ size = 120, className = "" }: { size?: number; className?: string }) {
  const { first, second } = wedding.couple.monogram;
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
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label={`${first} and ${second} wax seal`}>
      <polygon points={blob} fill="url(#wax-copper)" filter="url(#soft-shadow)" />
      <circle cx="50" cy="50" r="38.5" fill="none" stroke="#6d3318" strokeOpacity=".45" strokeWidth="2.2" />
      <circle cx="50" cy="50" r="37" fill="url(#wax-inner)" />
      <circle cx="50" cy="50" r="37" fill="none" stroke="#f0b98a" strokeOpacity=".35" strokeWidth=".8" />
      {leaves.map((l, i) => (
        <ellipse key={i} cx={l.x} cy={l.y} rx="3.6" ry="1.4" fill="#f1c08f" opacity=".7" transform={`rotate(${l.r} ${l.x} ${l.y})`} />
      ))}
      <text
        x="50"
        y="60"
        textAnchor="middle"
        style={{ fontFamily: "var(--font-cormorant), serif", fontStyle: "italic", fontWeight: 600 }}
        fontSize="30"
        fill="#ffe1bb"
        stroke="#5e2a12"
        strokeOpacity=".45"
        strokeWidth=".5"
        letterSpacing="-1"
      >
        {first}
        <tspan fontSize="22" dy="-4" dx="0" fill="#ffefcf" style={{ fontFamily: "var(--font-pinyon), cursive", fontStyle: "normal", fontWeight: 400 }}>
          &amp;
        </tspan>
        <tspan dy="4" dx="0">{second}</tspan>
      </text>
      {/* glossy highlight */}
      <ellipse cx="36" cy="28" rx="16" ry="7" fill="#fff" opacity=".14" transform="rotate(-28 36 28)" />
    </svg>
  );
}
