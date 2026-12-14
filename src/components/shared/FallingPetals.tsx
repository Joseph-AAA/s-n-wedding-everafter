"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface Petal {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  spin: number;
  opacity: number;
  hue: number;
}

/**
 * Drifting blossom petals rendered with GPU-friendly CSS transforms.
 * Generated after mount (avoids hydration mismatch), fewer on small screens,
 * and disabled entirely for prefers-reduced-motion.
 */
export function FallingPetals({ density = 1, className = "" }: { density?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    if (reduce) {
      setPetals([]);
      return;
    }
    const base = window.innerWidth < 640 ? 10 : window.innerWidth < 1024 ? 16 : 22;
    const count = Math.round(base * density);
    setPetals(
      Array.from({ length: count }, (_, id) => ({
        id,
        left: Math.random() * 100,
        size: 10 + Math.random() * 14,
        duration: 13 + Math.random() * 12,
        delay: -Math.random() * 25,
        drift: (Math.random() - 0.3) * 220,
        spin: 300 + Math.random() * 500,
        opacity: 0.55 + Math.random() * 0.4,
        hue: Math.random(),
      })),
    );
  }, [reduce, density]);

  if (!petals.length) return null;

  return (
    <div className={`pointer-events-none fixed inset-0 z-30 overflow-hidden ${className}`} aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 block will-change-transform"
          style={
            {
              left: `${p.left}%`,
              animation: `petal-fall ${p.duration}s linear ${p.delay}s infinite`,
              "--petal-drift": `${p.drift}px`,
              "--petal-spin": `${p.spin}deg`,
              "--petal-opacity": p.opacity,
            } as React.CSSProperties
          }
        >
          <span className="block" style={{ animation: `petal-flutter ${2.2 + p.hue * 2}s ease-in-out infinite` }}>
            <svg width={p.size} height={p.size * 0.8} viewBox="0 0 30 24">
              <path
                d="M2 14C4 5 14 0 24 3c4 1 5 4 3 6-1-1-3-1-3 1 0 6-8 13-15 12C4 21 1 18 2 14Z"
                fill={p.hue > 0.5 ? "url(#petal-blush)" : "url(#petal-white)"}
              />
              <path d="M5 15c5-3 10-6 17-9" strokeOpacity=".35" strokeWidth=".7" fill="none" style={{ stroke: "var(--ea-secondary,#e48fa3)" }} />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}
