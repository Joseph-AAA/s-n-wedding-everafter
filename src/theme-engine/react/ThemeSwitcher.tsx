"use client";

import { useTheme } from "./ThemeProvider";

/**
 * Preset buttons that switch the visitor's theme instantly (no reload).
 * Unstyled apart from layout; pass `className`/`buttonClassName` to style it.
 */
export function ThemeSwitcher({
  className = "",
  buttonClassName = "",
  label = "Theme",
}: {
  className?: string;
  buttonClassName?: string;
  label?: string;
}) {
  const { presets, active, published, choosePreset, clearPreference, preference } = useTheme();
  return (
    <div role="group" aria-label={label} className={className} style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      {presets.map((p) => {
        const selected = !active.custom && active.id === p.id;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={selected}
            onClick={() => choosePreset(p.id)}
            className={buttonClassName}
            data-selected={selected || undefined}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Dots colors={[p.colors.background, p.colors.primary, p.colors.secondary, p.colors.accent]} />
            {p.name}
          </button>
        );
      })}
      {active.custom && (
        <button type="button" aria-pressed className={buttonClassName} data-selected style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Dots colors={[active.colors.background, active.colors.primary, active.colors.secondary, active.colors.accent]} />
          Custom
        </button>
      )}
      {preference && (
        <button type="button" onClick={clearPreference} className={buttonClassName} title={`Back to the published theme (${published.name})`}>
          Reset
        </button>
      )}
    </div>
  );
}

function Dots({ colors }: { colors: string[] }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex" }}>
      {colors.map((c, i) => (
        <span
          key={i}
          style={{ width: 12, height: 12, borderRadius: 999, background: c, marginLeft: i ? -4 : 0, boxShadow: "0 0 0 1.5px #fff" }}
        />
      ))}
    </span>
  );
}
