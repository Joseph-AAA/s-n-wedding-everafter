"use client";

import { useMemo, useState, type ReactNode } from "react";
import { normalizeHex } from "../color";
import { checkReadability, resolveTheme, sanitizeColors, serializeSiteTheme } from "../resolve";
import { TOKEN_INFO } from "../tokens";
import { THEME_TOKENS, type ThemeColors, type ThemePreset, type ThemeToken } from "../types";
import { ThemePreview } from "./ThemePreview";

export interface ThemeEditorValue {
  themeId: string;
  colors?: Partial<ThemeColors>;
}

/**
 * Edits the ten semantic colours on top of a preset, with a native colour
 * picker, HEX input with validation, live preview and readability notes.
 *
 * Controlled only at the edges: it starts from `initial`, and reports through
 * `onApply` — so the same editor can drive a visitor preview today and a
 * dashboard that saves to a database later (`siteId` is used for the JSON).
 */
export function ThemeEditor({
  presets,
  initial,
  siteId,
  onApply,
  applyLabel = "Apply custom theme",
  className = "",
  applyClassName,
  resetClassName,
  renderPreview,
}: {
  presets: readonly ThemePreset[];
  initial: ThemeEditorValue;
  siteId: string;
  onApply: (value: ThemeEditorValue) => void;
  applyLabel?: string;
  className?: string;
  /** Classes for the Apply button; replaces the built-in neutral style (use for hover/active states). */
  applyClassName?: string;
  /** Classes for the Reset button; replaces the built-in neutral style. */
  resetClassName?: string;
  /** Custom preview; defaults to <ThemePreview>. */
  renderPreview?: (colors: ThemeColors) => ReactNode;
}) {
  const [baseId, setBaseId] = useState(initial.themeId);
  const base = presets.find((p) => p.id === baseId) ?? presets[0];
  const [colors, setColors] = useState<ThemeColors>(() => resolveTheme(presets, initial.themeId, initial.colors).colors);
  // What is typed in each HEX box (may be temporarily invalid while typing).
  const [drafts, setDrafts] = useState<Partial<Record<ThemeToken, string>>>({});

  const overrides = useMemo(() => {
    const o: Partial<ThemeColors> = {};
    for (const t of THEME_TOKENS) if (colors[t] !== base.colors[t]) o[t] = colors[t];
    return o;
  }, [colors, base]);
  const issues = useMemo(() => checkReadability(colors), [colors]);
  const invalid = THEME_TOKENS.filter((t) => drafts[t] !== undefined && !normalizeHex(drafts[t]!));
  const json = useMemo(
    () => JSON.stringify(JSON.parse(serializeSiteTheme({ siteId, themeId: base.id, colors: sanitizeColors(overrides) })), null, 2),
    [siteId, base.id, overrides],
  );

  const setToken = (t: ThemeToken, hex: string) => setColors((c) => ({ ...c, [t]: hex }));
  const resetTo = (id: string) => {
    const p = presets.find((x) => x.id === id) ?? presets[0];
    setBaseId(p.id);
    setColors({ ...p.colors });
    setDrafts({});
  };

  return (
    <div className={className} style={{ display: "grid", gap: 20 }}>
      <label style={{ display: "grid", gap: 6 }}>
        <span style={{ fontWeight: 600 }}>Start from preset</span>
        <select value={baseId} onChange={(e) => resetTo(e.target.value)} style={field}>
          {presets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 10 }}>
        <legend style={{ fontWeight: 600, marginBottom: 8 }}>Colours</legend>
        {THEME_TOKENS.map((t) => {
          const draft = drafts[t];
          const bad = draft !== undefined && !normalizeHex(draft);
          const id = `ea-token-${t}`;
          return (
            <div key={t} style={{ display: "grid", gridTemplateColumns: "44px 1fr 112px", gap: 10, alignItems: "center" }}>
              <input
                type="color"
                aria-label={`${TOKEN_INFO[t].label} colour picker`}
                value={colors[t]}
                onChange={(e) => {
                  setToken(t, e.target.value);
                  setDrafts((d) => ({ ...d, [t]: undefined }));
                }}
                style={{ width: 44, height: 36, padding: 0, border: "1px solid rgba(0,0,0,.2)", borderRadius: 8, background: "none", cursor: "pointer" }}
              />
              <label htmlFor={id} style={{ lineHeight: 1.2 }}>
                <span style={{ fontWeight: 600 }}>{TOKEN_INFO[t].label}</span>
                {colors[t] !== base.colors[t] && <span style={{ fontSize: 12, opacity: 0.7 }}> · changed</span>}
                <br />
                <span style={{ fontSize: 13, opacity: 0.75 }}>{TOKEN_INFO[t].hint}</span>
              </label>
              <div>
                <input
                  id={id}
                  type="text"
                  inputMode="text"
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={7}
                  aria-invalid={bad || undefined}
                  aria-describedby={bad ? `${id}-err` : undefined}
                  value={draft ?? colors[t]}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDrafts((d) => ({ ...d, [t]: v }));
                    const hex = normalizeHex(v);
                    if (hex) setToken(t, hex);
                  }}
                  onBlur={() => setDrafts((d) => ({ ...d, [t]: undefined }))}
                  style={{ ...field, width: "100%", fontFamily: "ui-monospace, monospace", borderColor: bad ? "#b3261e" : undefined }}
                />
                {bad && (
                  <span id={`${id}-err`} role="alert" style={{ display: "block", color: "#b3261e", fontSize: 12, marginTop: 2 }}>
                    Use #RGB or #RRGGBB
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </fieldset>

      <section aria-label="Readability" aria-live="polite" style={{ fontSize: 14 }}>
        <strong>Readability</strong>
        {issues.length === 0 ? (
          <p style={{ margin: "4px 0 0" }}>All checked colour pairs meet the recommended contrast.</p>
        ) : (
          <ul style={{ margin: "6px 0 0", paddingLeft: 18, display: "grid", gap: 4 }}>
            {issues.map((i) => (
              <li key={i.label} style={{ color: i.level === "warning" ? "#b3261e" : undefined }}>
                {i.level === "warning" ? "Hard to read: " : "Below recommended: "}
                {i.label} — {i.ratio}:1 (recommended {i.recommended}:1)
              </li>
            ))}
          </ul>
        )}
      </section>

      <div>{renderPreview ? renderPreview(colors) : <ThemePreview colors={colors} title={Object.keys(overrides).length ? "Custom theme" : base.name} />}</div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" onClick={() => resetTo(base.id)} className={resetClassName} style={resetClassName ? undefined : button}>
          Reset to {base.name}
        </button>
        <button type="button" disabled={invalid.length > 0} onClick={() => onApply({ themeId: base.id, colors: overrides })}
          className={applyClassName}
          style={applyClassName ? undefined : { ...button, fontWeight: 700 }}
        >
          {applyLabel}
        </button>
      </div>

      <details>
        <summary style={{ cursor: "pointer" }}>Theme JSON (for saving)</summary>
        <pre style={{ fontSize: 12, overflowX: "auto", padding: 12, borderRadius: 8, background: "rgba(0,0,0,.05)", margin: "8px 0 0" }}>{json}</pre>
      </details>
    </div>
  );
}

const field = { padding: "7px 10px", borderRadius: 8, border: "1px solid rgba(0,0,0,.25)", background: "#fff", color: "#222", font: "inherit" } as const;
const button = { padding: "8px 16px", borderRadius: 999, border: "1px solid rgba(0,0,0,.25)", background: "#fff", color: "#222", font: "inherit", cursor: "pointer" } as const;
