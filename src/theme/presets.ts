import type { ThemePreset } from "@/theme-engine";

/**
 * Crown & Seal Studio theme presets.
 *
 * Romantic Luxury is the site's original design: its colours are the ones
 * already in src/styles/globals.css and the components, and it is the
 * `baseline` preset — choosing it removes every override, so the original
 * stylesheet renders unchanged.
 *
 * To add a preset: append an object with a unique `id`, a `name` and all ten
 * colours. Nothing else needs to change; the switcher and editor list it.
 */
export const romanticLuxury: ThemePreset = {
  id: "romantic-luxury",
  name: "Romantic Luxury",
  description: "Blush, ivory and antique gold at golden hour — the original S & N design.",
  baseline: true,
  colors: {
    background: "#f7e6dc", // page gradient
    foreground: "#6e4a3a", // cocoa-soft: body text
    heading: "#4a2e22", // cocoa: headings
    primary: "#c9a063", // gold: icons, rules, line art
    secondary: "#e7a5b1", // blush-deep: florals and petals
    accent: "#b76e5b", // rose-gold
    card: "#fffaf3", // ivory: cards; text on buttons
    border: "#c9a063", // gold borders (used at reduced opacity)
    button: "#a5733d", // gold button fill
    decoration: "#6f5a7a", // dusk sky and scenery
  },
};

export const earthyElegance: ThemePreset = {
  id: "earthy-elegance",
  name: "Earthy Elegance",
  description: "Warm Sand, Slate Blue, Terracotta and Deep Olive.",
  colors: {
    background: "#f3ebe0", // a pale wash of Warm Sand
    foreground: "#4d5345", // olive-grey body text
    heading: "#34432f", // deepened Deep Olive for legible headings
    primary: "#4d6247", // Deep Olive: icons, rules, line art
    secondary: "#c9785e", // Terracotta: florals and petals
    accent: "#a95f47", // deeper Terracotta for details
    card: "#fbf8f2", // warm off-white cards
    border: "#d9c4aa", // Warm Sand borders
    button: "#a35a43", // Terracotta, deepened so button text stays readable
    decoration: "#8495a3", // Slate Blue sky and scenery
  },
};

export const lavenderRomance: ThemePreset = {
  id: "lavender-romance",
  name: "Lavender Romance",
  description: "Soft lilac and violet — romantic, elegant and feminine.",
  colors: {
    background: "#f4eff8",
    foreground: "#40324e",
    heading: "#59456e",
    primary: "#b9a1d5",
    secondary: "#a88bc9", // suggested #e8dff5; deepened so florals show and hero text stays legible
    accent: "#c4aedd", // suggested #d8c8e7; slightly deeper for the same reason
    card: "#fcf9ff",
    border: "#d9cbe8",
    button: "#80649f",
    decoration: "#6f5a8f", // suggested #c5a8d8; deep lavender dusk behind the white hero text
  },
};

export const sageGarden: ThemePreset = {
  id: "sage-garden",
  name: "Sage Garden",
  description: "Fresh sage and soft greens — natural and botanical.",
  colors: {
    background: "#f2f3ec",
    foreground: "#374337",
    heading: "#40533f",
    primary: "#829477",
    secondary: "#8fa583", // suggested #dce4d3; deepened so florals show and hero text stays legible
    accent: "#b7c7a8",
    card: "#fafbf6",
    border: "#d5ddcd",
    button: "#637b5c",
    decoration: "#5f7559", // suggested #a7ba99; deep sage dusk behind the white hero text
  },
};

export const midnightElegance: ThemePreset = {
  id: "midnight-elegance",
  name: "Midnight Elegance",
  description: "Deep navy with champagne gold — dramatic and luxurious.",
  colors: {
    background: "#f1f0ec",
    foreground: "#344052",
    heading: "#172a43",
    primary: "#243b5a",
    secondary: "#a9946a", // suggested #d9c9a5; deeper champagne so florals show and hero text stays legible
    accent: "#b99a5e",
    card: "#faf9f5",
    border: "#d8d2c5",
    button: "#243b5a",
    decoration: "#243b5a", // suggested #c5ad78; a midnight-navy sky behind the white hero text
  },
};

export const themePresets: readonly ThemePreset[] = [romanticLuxury, earthyElegance, lavenderRomance, sageGarden, midnightElegance];
