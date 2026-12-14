/**
 * Hand-built SVG cherry blossoms. Gradients come from <SvgDefs/>.
 * `BlossomG` / `LeafG` / `BudG` are <g> fragments for composing inside an <svg>.
 */

type Tone = "pink" | "white" | "blush";
const fillFor = (tone: Tone) => `url(#petal-${tone})`;

const PETAL = "M50 50C37 42 29 27 37 15c4-5 9-4 13 1 4-5 9-6 13-1 8 12 0 27-13 35Z";

export function BlossomG({
  x,
  y,
  size = 40,
  rotate = 0,
  tone = "pink",
  opacity = 1,
}: {
  x: number;
  y: number;
  size?: number;
  rotate?: number;
  tone?: Tone;
  opacity?: number;
}) {
  const s = size / 100;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s}) rotate(${rotate} 50 50)`} opacity={opacity}>
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={r} d={PETAL} fill={fillFor(tone)} strokeOpacity=".35" strokeWidth=".8" transform={`rotate(${r} 50 50)`} style={{ stroke: "var(--ea-secondary,#e6a0b0)" }} />
      ))}
      {/* petal veins */}
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={`v${r}`} d="M50 48 50 26" strokeOpacity=".35" strokeWidth=".9" transform={`rotate(${r} 50 50)`} style={{ stroke: "var(--ea-secondary,#e48fa3)" }} />
      ))}
      {/* stamens */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const len = 12 + (i % 3) * 3;
        const ex = +(50 + Math.cos(a) * len).toFixed(2);
        const ey = +(50 + Math.sin(a) * len).toFixed(2);
        return (
          <g key={`s${i}`}>
            <line x1="50" y1="50" x2={ex} y2={ey} strokeWidth=".9" style={{ stroke: "var(--ea-secondary-600,#d8728a)" }} />
            <circle cx={ex} cy={ey} r="1.9" fill="#e9b24f" />
          </g>
        );
      })}
      <circle cx="50" cy="50" r="5" fill="#d9a441" />
      <circle cx="49" cy="49" r="2.2" style={{ fill: "var(--ea-primary-200,#f6d27d)" }} />
    </g>
  );
}

export function LeafG({ x, y, size = 30, rotate = 0 }: { x: number; y: number; size?: number; rotate?: number }) {
  const s = size / 30;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M0 0C6-6 18-7 30 0 18 7 6 6 0 0Z" fill="url(#leaf-green)" opacity=".9" />
      <path d="M1 0H27" stroke="#3e5530" strokeWidth=".6" opacity=".5" />
    </g>
  );
}

export function BudG({ x, y, size = 10, rotate = 0 }: { x: number; y: number; size?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={`M0 0c${size * 0.5}-${size * 0.2} ${size * 0.6}-${size} 0-${size * 1.3}-${size * 0.6} ${size * 0.3}-${size * 0.5} ${size * 1.1} 0 ${size * 1.3}Z`} fill="url(#petal-pink)" />
      <path d={`M0 ${size * 0.2}l-${size * 0.25} ${size * 0.25}M0 ${size * 0.2}l${size * 0.25} ${size * 0.25}`} stroke="#6a8a4f" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

/** Standalone blossom (for falling petals' bigger siblings, accents, etc.). */
export function Blossom({ size = 40, tone = "pink", className = "", rotate = 0 }: { size?: number; tone?: Tone; className?: string; rotate?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <BlossomG x={50} y={50} size={100} tone={tone} rotate={rotate} />
    </svg>
  );
}

/**
 * Overhanging cherry branch for scene corners. Drawn hanging from the
 * top-right; mirror it with `flip` for the left side.
 */
export function BlossomBranch({ className = "", flip = false, width = 420 }: { className?: string; flip?: boolean; width?: number }) {
  const blossoms: [number, number, number, number, Tone][] = [
    [330, 40, 58, 10, "pink"], [278, 70, 50, 40, "white"], [372, 108, 54, -20, "pink"], [228, 112, 44, 15, "pink"],
    [318, 150, 62, 30, "white"], [176, 150, 40, -10, "blush"], [262, 196, 48, 60, "pink"], [380, 210, 46, 5, "pink"],
    [130, 196, 34, 25, "white"], [208, 240, 40, -30, "pink"], [338, 268, 52, 18, "white"], [92, 236, 28, 0, "pink"],
    [396, 22, 40, 50, "white"], [250, 20, 36, -40, "pink"],
  ];
  return (
    <svg
      width={width}
      height={width * 0.75}
      viewBox="0 0 420 315"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <g fill="none" stroke="url(#branch-brown)" strokeLinecap="round">
        <path d="M430 0C380 40 300 90 240 130S120 210 70 250" strokeWidth="6" />
        <path d="M330 60C350 120 360 170 350 260" strokeWidth="4" />
        <path d="M260 115c10 40 8 70-6 100" strokeWidth="3" />
        <path d="M410 70c-20 40-30 90-28 150" strokeWidth="3.5" />
        <path d="M180 170c25 20 35 45 30 80" strokeWidth="2.4" />
        <path d="M300 40C290 20 270 10 240 15" strokeWidth="3" />
      </g>
      {[
        [300, 100, 26, 160], [214, 140, 22, 200], [350, 190, 24, 100], [150, 200, 20, 210], [395, 150, 26, 80],
        [240, 230, 22, 120], [120, 230, 18, 200], [280, 30, 20, 190],
      ].map(([x, y, s, r], i) => (
        <LeafG key={i} x={x} y={y} size={s} rotate={r} />
      ))}
      {blossoms.map(([x, y, s, r, t], i) => (
        <BlossomG key={i} x={x} y={y} size={s} rotate={r} tone={t} />
      ))}
      {[
        [160, 168, 9, 210], [300, 230, 10, 160], [72, 254, 8, 230], [360, 300, 9, 180], [200, 268, 8, 170],
      ].map(([x, y, s, r], i) => (
        <BudG key={i} x={x} y={y} size={s} rotate={r} />
      ))}
    </svg>
  );
}

/** Low floral spray: used at the envelope corner and card edges. */
export function FloralSpray({ className = "", width = 260, flip = false }: { className?: string; width?: number; flip?: boolean }) {
  return (
    <svg
      width={width}
      height={width * 0.62}
      viewBox="0 0 260 160"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      {/* fine stems with baby's breath */}
      <g stroke="#7a8f5c" strokeWidth="1" fill="none" opacity=".8">
        <path d="M120 120C110 80 95 50 80 20" />
        <path d="M130 118C150 80 175 60 210 50" />
        <path d="M110 125C80 110 50 100 15 100" />
        <path d="M140 122c30 0 60 8 100 30" />
      </g>
      {[
        [80, 20], [86, 32], [72, 40], [210, 50], [196, 58], [222, 62], [15, 100], [28, 92], [240, 152], [228, 140], [95, 48], [180, 64],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3.2" fill="#fff6f4" strokeWidth=".6" style={{ stroke: "var(--ea-secondary-300,#f0c5cd)" }} />
          <circle cx={x} cy={y} r="1" fill="#e9b24f" />
        </g>
      ))}
      <LeafG x={110} y={118} size={34} rotate={200} />
      <LeafG x={150} y={120} size={30} rotate={-20} />
      <LeafG x={90} y={95} size={24} rotate={230} />
      <LeafG x={170} y={100} size={24} rotate={-40} />
      <BlossomG x={74} y={104} size={58} rotate={12} tone="pink" />
      <BlossomG x={132} y={96} size={74} rotate={-8} tone="white" />
      <BlossomG x={190} y={112} size={56} rotate={30} tone="pink" />
      <BlossomG x={108} y={58} size={40} rotate={40} tone="blush" />
      <BlossomG x={42} y={76} size={34} rotate={-20} tone="white" />
      <BudG x={160} y={62} size={10} rotate={30} />
      <BudG x={60} y={50} size={9} rotate={-30} />
    </svg>
  );
}
