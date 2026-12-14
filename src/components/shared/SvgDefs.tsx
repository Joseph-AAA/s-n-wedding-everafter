/**
 * Shared SVG gradients/filters, rendered once in the root layout.
 * Any inline <svg> on the page can reference them with url(#id).
 */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {/* Blossom petals */}
        <radialGradient id="petal-pink" cx="50%" cy="95%" r="95%">
          <stop offset="0" style={{ stopColor: "var(--ea-secondary,#e58ea2)" }} />
          <stop offset=".45" style={{ stopColor: "var(--ea-secondary-300,#f4bccb)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-background-300,#fde9ee)" }} />
        </radialGradient>
        <radialGradient id="petal-white" cx="50%" cy="95%" r="95%">
          <stop offset="0" style={{ stopColor: "var(--ea-secondary-300,#f1b9c6)" }} />
          <stop offset=".4" style={{ stopColor: "var(--ea-background-300,#fbe6ea)" }} />
          <stop offset="1" stopColor="#ffffff" />
        </radialGradient>
        <radialGradient id="petal-blush" cx="50%" cy="90%" r="100%">
          <stop offset="0" style={{ stopColor: "var(--ea-secondary,#ec9fb0)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-background,#f9d3db)" }} />
        </radialGradient>
        <linearGradient id="leaf-green" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#8fa66b" />
          <stop offset="1" stopColor="#56713f" />
        </linearGradient>
        <linearGradient id="branch-brown" x1="0" x2="1">
          <stop offset="0" style={{ stopColor: "var(--ea-foreground-600,#5b3a2c)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-foreground,#7d5440)" }} />
        </linearGradient>

        {/* Metals */}
        <linearGradient id="gold-metal" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--ea-primary-100,#fbe7b5)" }} />
          <stop offset=".35" style={{ stopColor: "var(--ea-primary,#d9ad62)" }} />
          <stop offset=".55" style={{ stopColor: "var(--ea-primary-600,#b8873f)" }} />
          <stop offset=".8" style={{ stopColor: "var(--ea-primary-300,#e6c27f)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-primary-700,#9a6e30)" }} />
        </linearGradient>
        <linearGradient id="gold-metal-h" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: "var(--ea-primary-700,#9a6e30)" }} />
          <stop offset=".25" style={{ stopColor: "var(--ea-primary-300,#e9c98a)" }} />
          <stop offset=".5" style={{ stopColor: "var(--ea-primary-100,#fff0c8)" }} />
          <stop offset=".75" style={{ stopColor: "var(--ea-primary,#d4a65e)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-primary-700,#8f6428)" }} />
        </linearGradient>
        <radialGradient id="wax-copper" cx="38%" cy="32%" r="75%">
          <stop offset="0" style={{ stopColor: "var(--ea-primary,#e9a571)" }} />
          <stop offset=".45" style={{ stopColor: "var(--ea-accent,#b8673a)" }} />
          <stop offset=".85" style={{ stopColor: "var(--ea-accent-700,#8a4523)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-accent-800,#6d3318)" }} />
        </radialGradient>
        <radialGradient id="wax-inner" cx="45%" cy="40%" r="70%">
          <stop offset="0" style={{ stopColor: "var(--ea-accent,#c47a4a)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-accent-700,#8d4824)" }} />
        </radialGradient>

        {/* Satin ribbon */}
        <linearGradient id="satin" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--ea-card,#fffaf0)" }} />
          <stop offset=".4" style={{ stopColor: "var(--ea-background,#f3e2c6)" }} />
          <stop offset=".7" style={{ stopColor: "var(--ea-primary-200,#e6cda3)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-background,#f8ecd6)" }} />
        </linearGradient>

        {/* Warm light */}
        <radialGradient id="warm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopOpacity="1" style={{ stopColor: "var(--ea-card,#fff6d8)" }} />
          <stop offset=".35" stopOpacity=".85" style={{ stopColor: "var(--ea-primary-200,#ffd98a)" }} />
          <stop offset=".7" stopColor="#ffb257" stopOpacity=".3" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="flame" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".35" style={{ stopColor: "var(--ea-primary-100,#fff1b8)" }} />
          <stop offset=".7" stopColor="#ffbf4d" />
          <stop offset="1" stopColor="#ff8a1e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lantern-glass" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopOpacity=".55" style={{ stopColor: "var(--ea-primary-100,#ffe9b8)" }} />
          <stop offset=".6" stopOpacity=".7" style={{ stopColor: "var(--ea-primary-200,#ffcf7a)" }} />
          <stop offset="1" stopColor="#ffb85c" stopOpacity=".85" />
        </linearGradient>

        <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodOpacity=".35" style={{ floodColor: "var(--ea-accent-800,#5a2d12)" }} />
        </filter>
        <filter id="emboss" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy=".6" stdDeviation=".3" floodOpacity=".55" style={{ floodColor: "var(--ea-primary-700,#8a6430)" }} />
        </filter>
      </defs>
    </svg>
  );
}
