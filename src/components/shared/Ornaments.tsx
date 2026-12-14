/** Fine gold ornaments: heart divider, laurel sprig, corner flourish. */

interface DividerProps {
  width?: number;
  color?: string;
  className?: string;
}

/** ─────◇ ♡ ◇───── divider used under headings. */
export function HeartDivider({ width = 320, color = "var(--ea-primary,#c9a063)", className = "" }: DividerProps) {
  const mid = width / 2;
  return (
    <svg width="100%" style={{ maxWidth: width }} height="18" viewBox={`0 0 ${width} 18`} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`dl-${width}`} x1="0" x2="1">
          <stop offset="0" stopOpacity="0" style={{ stopColor: color }} />
          <stop offset=".5" stopOpacity="1" style={{ stopColor: color }} />
          <stop offset="1" stopOpacity="0" style={{ stopColor: color }} />
        </linearGradient>
      </defs>
      <path d={`M0 9H${mid - 26}M${mid + 26} 9H${width}`} stroke={`url(#dl-${width})`} strokeWidth="1" />
      <path d={`M${mid - 26} 9l5-2.5v5zM${mid + 26} 9l-5-2.5v5z`} style={{ fill: color }} />
      <path d={`M${mid - 21} 9h8M${mid + 13} 9h8`} strokeWidth="1" style={{ stroke: color }} />
      <path
        d={`M${mid} 15c-4.5-3-6.5-5.2-6-7.5.5-2.4 3.8-3 6 -.6 2.2-2.4 5.5-1.8 6 .6.5 2.3-1.5 4.5-6 7.5Z`}
        fill="none"
       
        strokeWidth="1.1" style={{ stroke: color }} />
    </svg>
  );
}

/** A curved laurel branch. Mirror with `flip`. */
export function Laurel({
  size = 80,
  flip = false,
  color = "var(--ea-primary,#c9a063)",
  className = "",
}: {
  size?: number;
  flip?: boolean;
  color?: string;
  className?: string;
}) {
  const leaves = [
    [30, 92, -30], [24, 80, -38], [20, 67, -45], [18, 54, -55], [19, 41, -65], [23, 29, -75], [29, 18, -88],
  ];
  const leavesIn = [
    [38, 86, 40], [32, 72, 32], [29, 59, 24], [28, 46, 14], [30, 33, 4], [34, 22, -8],
  ];
  return (
    <svg
      width={size * 0.55}
      height={size}
      viewBox="0 0 55 100"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path d="M42 98C22 82 14 56 30 12" fill="none" strokeWidth="1.3" strokeLinecap="round" style={{ stroke: color }} />
      {leaves.map(([x, y, r], i) => (
        <ellipse key={`o${i}`} cx={x} cy={y} rx="7.5" ry="2.8" opacity={0.92} transform={`rotate(${r} ${x} ${y}) translate(-6 0)`} style={{ fill: color }} />
      ))}
      {leavesIn.map(([x, y, r], i) => (
        <ellipse key={`i${i}`} cx={x} cy={y} rx="6.5" ry="2.4" opacity={0.78} transform={`rotate(${r} ${x} ${y}) translate(6 0)`} style={{ fill: color }} />
      ))}
      <circle cx="30" cy="9" r="2.4" style={{ fill: color }} />
    </svg>
  );
}

/** Ornate card corner (top-left orientation; rotate for others). */
export function CornerFlourish({ size = 70, color = "var(--ea-primary,#c9a063)", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 70 70" className={className} aria-hidden="true">
      <g fill="none" strokeWidth="1.1" strokeLinecap="round" style={{ stroke: color }}>
        <path d="M4 66V20C4 10 10 4 20 4h46" />
        <path d="M9 66V22c0-8 5-13 13-13h44" opacity=".55" />
        <path d="M14 30c0-9 7-16 16-16 6 0 9 4 7 8-2 3-6 2-6-1" />
        <path d="M18 40c-4-4-4-11 1-14M40 18c-4-4-11-4-14 1" opacity=".75" />
      </g>
      <circle cx="20" cy="20" r="1.8" style={{ fill: color }} />
    </svg>
  );
}
