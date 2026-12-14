import type { CSSProperties } from "react";
import { colorsToCssVars, tokenVar } from "../resolve";
import type { ThemeColors } from "../types";

/**
 * A small, self-contained mock page showing a colour set: background, card,
 * heading, text, button, border, accents and decoration. Its variables are
 * scoped to this element, so it never changes the page around it.
 */
export function ThemePreview({ colors, title = "Preview", className = "" }: { colors: ThemeColors; title?: string; className?: string }) {
  const v = (t: Parameters<typeof tokenVar>[0], s?: Parameters<typeof tokenVar>[1]) => `var(${tokenVar(t, s)})`;
  const root: CSSProperties = {
    ...(colorsToCssVars(colors) as CSSProperties),
    background: `linear-gradient(180deg, ${v("background", "200")}, ${v("background")})`,
    color: v("foreground"),
    borderRadius: 16,
    padding: 20,
    border: `1px solid ${v("border", "200")}`,
    position: "relative",
    overflow: "hidden",
  };
  return (
    <div className={className} style={root} aria-label={`${title}: theme preview`}>
      {/* Decoration: a soft scenic band */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "0 0 auto 0",
          height: 54,
          background: `linear-gradient(180deg, ${v("decoration")}, ${v("decoration", "200")} 70%, transparent)`,
          opacity: 0.85,
        }}
      />
      <div style={{ position: "relative", marginTop: 26, background: v("card"), border: `1px solid ${v("border")}`, borderRadius: 14, padding: 18, boxShadow: `0 8px 24px color-mix(in srgb, ${v("heading")} 14%, transparent)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: 999, border: `1.5px solid ${v("primary")}`, color: v("primary"), display: "grid", placeItems: "center", fontSize: 14 }}>
            ♥
          </span>
          <strong style={{ color: v("heading"), fontSize: 20, fontFamily: "var(--font-display, Georgia, serif)" }}>{title}</strong>
        </div>
        <div aria-hidden="true" style={{ height: 1, margin: "12px 0", background: `linear-gradient(90deg, transparent, ${v("primary")}, transparent)` }} />
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>Body text reads like this on a card. Details, dates and messages use this colour.</p>
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
          <span
            style={{
              background: `linear-gradient(180deg, ${v("button", "300")}, ${v("button")} 55%, ${v("button", "600")})`,
              color: v("card"),
              borderRadius: 999,
              padding: "7px 16px",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Button
          </span>
          <span style={{ border: `1px solid ${v("border")}`, color: v("heading"), borderRadius: 999, padding: "6px 14px", fontSize: 14, background: v("background", "200") }}>Outline</span>
          <span style={{ display: "inline-flex", gap: 6, marginLeft: "auto" }} aria-hidden="true">
            {(["primary", "secondary", "accent"] as const).map((t) => (
              <span key={t} title={t} style={{ width: 18, height: 18, borderRadius: 999, background: v(t), boxShadow: `0 0 0 2px ${v("card")}` }} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
