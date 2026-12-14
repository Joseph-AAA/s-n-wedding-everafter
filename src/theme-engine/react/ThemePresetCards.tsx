"use client";

import type { CSSProperties } from "react";
import type { ThemePreset } from "../types";
import { useTheme } from "./ThemeProvider";

/**
 * Compact, clickable cards for every preset: a mini preview, the name, a short
 * description and colour swatches. Choosing a card applies that preset as the
 * visitor's theme (same as <ThemeSwitcher>); the selected card is marked.
 * Layout is a responsive grid; pass `className` to adjust spacing.
 */
export function ThemePresetCards({ className = "", label = "Theme presets" }: { className?: string; label?: string }) {
  const { presets, active, choosePreset } = useTheme();
  return (
    <div
      role="group"
      aria-label={label}
      className={className}
      style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 170px), 1fr))" }}
    >
      {presets.map((p) => {
        const selected = !active.custom && active.id === p.id;
        return <PresetCard key={p.id} preset={p} selected={selected} onSelect={() => choosePreset(p.id)} />;
      })}
    </div>
  );
}

function PresetCard({ preset, selected, onSelect }: { preset: ThemePreset; selected: boolean; onSelect: () => void }) {
  const c = preset.colors;
  const card: CSSProperties = {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
    padding: 0,
    overflow: "hidden",
    borderRadius: 14,
    background: c.card,
    color: c.foreground,
    font: "inherit",
    cursor: "pointer",
    border: `1px solid ${selected ? c.heading : "rgba(0,0,0,.12)"}`,
    boxShadow: selected ? `0 0 0 2px ${c.heading}, 0 8px 20px rgba(0,0,0,.12)` : "0 3px 10px rgba(0,0,0,.06)",
    transition: "box-shadow .2s, transform .2s",
  };
  return (
    <button type="button" aria-pressed={selected} data-theme-id={preset.id} onClick={onSelect} style={card}>
      {/* Mini preview: sky band, page, card with heading and button */}
      <span aria-hidden="true" style={{ display: "block", position: "relative", height: 66, background: `linear-gradient(180deg, ${c.decoration} 0%, ${c.background} 72%)` }}>
        <span
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            bottom: 8,
            height: 34,
            borderRadius: 8,
            background: c.card,
            border: `1px solid ${c.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 10px",
          }}
        >
          <span style={{ color: c.heading, fontFamily: "var(--font-script, cursive)", fontSize: 18, lineHeight: 1 }}>Aa</span>
          <span style={{ width: 34, height: 3, borderRadius: 3, background: c.primary }} />
          <span style={{ background: c.button, color: c.card, borderRadius: 999, fontSize: 9, fontWeight: 700, padding: "3px 8px" }}>RSVP</span>
        </span>
      </span>
      <span style={{ display: "block", padding: "10px 12px 12px" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <strong style={{ color: c.heading, fontSize: 16, lineHeight: 1.2 }}>{preset.name}</strong>
          {selected && (
            <span style={{ fontSize: 11, fontWeight: 700, color: c.card, background: c.heading, borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap" }}>
              ✓ Selected
            </span>
          )}
        </span>
        {preset.description && <span style={{ display: "block", fontSize: 13, lineHeight: 1.35, marginTop: 4, opacity: 0.85 }}>{preset.description}</span>}
        <span aria-hidden="true" style={{ display: "flex", gap: 5, marginTop: 8 }}>
          {[c.primary, c.secondary, c.accent, c.button, c.decoration].map((col, i) => (
            <span key={i} style={{ width: 16, height: 16, borderRadius: 999, background: col, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12)" }} />
          ))}
        </span>
      </span>
    </button>
  );
}
