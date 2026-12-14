# EverAfter theme engine

A small, dependency-free (React only) theme engine. It knows nothing about any
particular wedding, so this folder can later move unchanged into a shared
package such as `everafter-platform/packages/theme-engine`.

## Concepts

| Concept | Where | Notes |
|---|---|---|
| **Tokens** | `types.ts` | 10 semantic colours: background, foreground, heading, primary, secondary, accent, card, border, button, decoration. |
| **Shades** | `resolve.ts` | Each token also gets 8 shades (`-50`…`-300` lighter, `-600`…`-900` darker), 90 CSS variables in all: `--ea-primary`, `--ea-primary-200`, … |
| **Preset** | host app | `{ id, name, colors, baseline? }`. The `baseline` preset is the host stylesheet's own palette; choosing it removes every override. |
| **Published theme** | host app / database | `SiteThemeConfig { siteId, themeId, colors? }`: the couple's choice, one per site. Rendered on the server by `<ThemeHead>`. |
| **Visitor preference** | browser only | A guest's temporary choice in `localStorage`, keyed by `siteId`. Never changes the published theme. Only used when the site allows it. |

## How a host app connects

1. Write colours in the stylesheet as `var(--ea-<token>[-<shade>], <original>)`.
   With no theme applied the original value shows, so the baseline design is untouched.
2. Put `<ThemeHead … />` in `<head>`, and `<ThemeProvider …>` around the app.
3. Optional UI: `<ThemeSwitcher>`, `<ThemeEditor>`, `<ThemePreview>`.

## Saving to a database

`SiteThemeConfig` is plain JSON. Store it as `jsonb`, reading it with
`parseSiteTheme()` (which validates it) and writing it with `serializeSiteTheme()`.
`ThemeEditor` produces the same shape through `onApply`, so a dashboard can
save it instead of applying it as a preference.

## Extracting to a package

Move this folder as is. Export `index.ts` (server-safe) and `client.ts`
(`"use client"` components) as two entry points, and declare `react` as a peer
dependency. Nothing in this folder imports from the host app.
