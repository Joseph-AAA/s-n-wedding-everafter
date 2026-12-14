/** Flowing translucent silk ribbons and draped arch curtains (pure SVG). */

export function SilkRibbon({ className = "", variant = "top" }: { className?: string; variant?: "top" | "bottom" }) {
  const id = `silk-${variant}`;
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="none" className={`pointer-events-none ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".25" stopColor="#fffaf4" stopOpacity=".85" />
          <stop offset=".42" stopOpacity=".35" style={{ stopColor: "var(--ea-background,#f6dfd3)" }} />
          <stop offset=".55" stopOpacity=".9" style={{ stopColor: "var(--ea-card,#fff7ef)" }} />
          <stop offset=".72" stopOpacity=".3" style={{ stopColor: "var(--ea-background,#f3d6cb)" }} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-hi`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {variant === "top" ? (
        <>
          <path d="M-20 -20C120 60 160 150 120 240S40 380 -20 400V-20Z" fill={`url(#${id})`} />
          <path d="M-20 -20C200 10 330 60 380 20 420 -10 460 -20 520 -20Z" fill={`url(#${id})`} opacity=".8" />
          <path d="M40 0C140 70 150 170 100 260" stroke={`url(#${id}-hi)`} strokeWidth="3" fill="none" opacity=".8" />
          <path d="M0 10C180 40 300 60 400 10" stroke={`url(#${id}-hi)`} strokeWidth="2" fill="none" opacity=".7" />
        </>
      ) : (
        <>
          <path d="M-20 420C40 300 160 250 280 290S480 380 620 330V420Z" fill={`url(#${id})`} />
          <path d="M-20 420C80 360 200 340 320 360S520 420 620 400V420Z" fill={`url(#${id})`} opacity=".7" />
          <path d="M20 380C120 300 220 280 320 310S480 360 600 340" stroke={`url(#${id}-hi)`} strokeWidth="3" fill="none" opacity=".8" />
        </>
      )}
    </svg>
  );
}

/** One tied-back curtain panel. Mirror with `flip`. */
export function Curtain({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 300"
      preserveAspectRatio="none"
      className={`pointer-events-none ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="curtain-folds" x1="0" x2="1">
          <stop offset="0" stopColor="#fffaf6" stopOpacity=".95" />
          <stop offset=".15" stopOpacity=".7" style={{ stopColor: "var(--ea-background,#f3e3dc)" }} />
          <stop offset=".3" stopColor="#fffaf6" stopOpacity=".95" />
          <stop offset=".45" stopOpacity=".65" style={{ stopColor: "var(--ea-background,#efdcd5)" }} />
          <stop offset=".6" stopColor="#fffaf6" stopOpacity=".9" />
          <stop offset=".78" stopOpacity=".6" style={{ stopColor: "var(--ea-background,#f1dfd8)" }} />
          <stop offset="1" stopColor="#fffaf6" stopOpacity=".85" />
        </linearGradient>
      </defs>
      {/* gathered at the top, tied back two-thirds down, pooling on the floor */}
      <path d="M0 0H70C62 60 40 140 34 190 46 230 70 270 92 300H0Z" fill="url(#curtain-folds)" />
      <path d="M0 186C14 194 26 194 38 188" strokeWidth="3" fill="none" style={{ stroke: "var(--ea-primary-300,#d8b98a)" }} />
      <circle cx="36" cy="189" r="3.5" fill="url(#gold-metal)" />
    </svg>
  );
}
