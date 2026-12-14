import type { ThemeToken } from "./types";

/** Human labels for the editor. Generic: no product- or site-specific wording. */
export const TOKEN_INFO: Record<ThemeToken, { label: string; hint: string }> = {
  background: { label: "Background", hint: "Page background" },
  foreground: { label: "Text", hint: "Body text" },
  heading: { label: "Headings", hint: "Titles and headings" },
  primary: { label: "Primary", hint: "Main accent: icons, lines, highlights" },
  secondary: { label: "Secondary", hint: "Soft accent: florals and highlights" },
  accent: { label: "Accent", hint: "Deeper details" },
  card: { label: "Cards", hint: "Cards and panels; also text on buttons" },
  border: { label: "Borders", hint: "Borders and dividers" },
  button: { label: "Buttons", hint: "Button fill" },
  decoration: { label: "Decoration", hint: "Scenery and decorative backdrops" },
};
