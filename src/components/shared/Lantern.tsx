/**
 * Gold lantern with a living candle: layered warm glow (pulsing), a flickering
 * flame, light spilling on the glass, and a pool of light beneath it.
 */
export function Lantern({ height = 220, className = "", delay = 0 }: { height?: number; className?: string; delay?: number }) {
  const width = height * 0.5;
  const d = { animationDelay: `${delay}s` };
  return (
    <div className={`pointer-events-none relative ${className}`} style={{ width, height }} aria-hidden="true">
      {/* wide ambient halo */}
      <div
        className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full animate-glow mix-blend-screen"
        style={{
          width: width * 3.4,
          height: width * 3.4,
          background: "radial-gradient(circle, rgba(255,214,140,.55) 0%, rgba(255,180,90,.22) 35%, rgba(255,160,70,0) 70%)",
          ...d,
        }}
      />
      {/* floor light pool */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-[50%] animate-glow"
        style={{
          bottom: -height * 0.04,
          width: width * 2.6,
          height: height * 0.16,
          background: "radial-gradient(ellipse, rgba(255,214,150,.6) 0%, rgba(255,190,110,.18) 50%, transparent 75%)",
          ...d,
        }}
      />
      <svg viewBox="0 0 100 200" width={width} height={height} className="relative">
        {/* hanging ring + cap */}
        <circle cx="50" cy="9" r="6" fill="none" stroke="url(#gold-metal)" strokeWidth="2.6" />
        <path d="M50 15v6" stroke="url(#gold-metal)" strokeWidth="3" />
        <path d="M30 40Q50 14 70 40Z" fill="url(#gold-metal)" />
        <path d="M24 46h52l-5-7H29Z" fill="url(#gold-metal-h)" />
        <path d="M44 22h12l-2 4H46Z" fill="url(#gold-metal)" />

        {/* glass body */}
        <rect x="27" y="46" width="46" height="104" fill="url(#lantern-glass)" />
        {/* inner light bloom on glass */}
        <ellipse cx="50" cy="112" rx="24" ry="38" fill="url(#warm-glow)" className="animate-glow" style={{ ...d, transformOrigin: "50px 112px" }} />

        {/* candle */}
        <rect x="42" y="112" width="16" height="32" rx="2" fill="#fff6e6" />
        <ellipse cx="50" cy="112" rx="8" ry="2" fill="#ffe9c6" />
        <path d="M50 111v-4" stroke="#3a2a20" strokeWidth="1" />
        {/* flame */}
        <g className="animate-flicker" style={{ ...d, transformOrigin: "50px 110px", transformBox: "view-box" }}>
          <ellipse cx="50" cy="98" rx="9" ry="14" fill="url(#warm-glow)" opacity=".9" />
          <path d="M50 84c4 6 6 10 6 14a6 6 0 0 1-12 0c0-4 2-8 6-14Z" fill="url(#flame)" />
          <path d="M50 92c2 3 2.6 5 2.6 6.6a2.6 2.6 0 0 1-5.2 0c0-1.6.6-3.6 2.6-6.6Z" fill="#fff" opacity=".95" />
        </g>

        {/* frame bars */}
        <g fill="url(#gold-metal)">
          <rect x="25" y="46" width="4" height="104" />
          <rect x="71" y="46" width="4" height="104" />
          <rect x="48.6" y="46" width="2.8" height="104" opacity=".85" />
          <rect x="25" y="78" width="50" height="2.2" opacity=".8" />
        </g>
        {/* glass reflections */}
        <path d="M32 52v90" stroke="#fff" strokeOpacity=".35" strokeWidth="1.6" />
        <path d="M66 52v40" stroke="#fff" strokeOpacity=".2" strokeWidth="1.2" />

        {/* base */}
        <path d="M22 150h56l4 9H18Z" fill="url(#gold-metal-h)" />
        <path d="M26 159h48v6H26Z" fill="url(#gold-metal)" />
        <path d="M20 165h60l3 8H17Z" fill="url(#gold-metal-h)" />
        <path d="M30 173h8v6h-8zM62 173h8v6h-8z" fill="url(#gold-metal)" />
      </svg>
    </div>
  );
}

/**
 * A draped string of warm micro bulbs. Each bulb has a core, a soft halo and
 * a staggered twinkle so the string feels genuinely lit.
 */
export function BulbString({
  width = 300,
  sag = 40,
  count = 14,
  className = "",
  vertical = false,
}: {
  width?: number;
  sag?: number;
  count?: number;
  className?: string;
  vertical?: boolean;
}) {
  const h = sag + 24;
  const points = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const x = t * width;
    const y = 8 + 4 * sag * t * (1 - t);
    return { x, y };
  });
  return (
    <svg
      width={width}
      height={h}
      viewBox={`0 0 ${width} ${h}`}
      className={`pointer-events-none overflow-visible ${className}`}
      style={vertical ? { transform: "rotate(90deg)" } : undefined}
      aria-hidden="true"
    >
      <path d={`M0 8Q${width / 2} ${8 + sag * 2} ${width} 8`} fill="none" stroke="#6b5440" strokeOpacity=".55" strokeWidth="1" />
      {points.map((p, i) => (
        <g key={i} className="animate-twinkle" style={{ animationDelay: `${(i * 0.37) % 3.2}s`, animationDuration: `${2.6 + (i % 4) * 0.5}s` }}>
          <circle cx={p.x} cy={p.y + 3} r="9" fill="url(#warm-glow)" opacity=".85" />
          <circle cx={p.x} cy={p.y + 3} r="2.4" fill="#fff4d0" />
          <circle cx={p.x} cy={p.y + 3} r="1.1" fill="#ffffff" />
        </g>
      ))}
    </svg>
  );
}
