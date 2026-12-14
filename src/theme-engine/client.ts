"use client";

/** Client-only parts of the theme engine (they use state, effects or storage). */
export { ThemeProvider, useTheme } from "./react/ThemeProvider";
export { ThemeSwitcher } from "./react/ThemeSwitcher";
export { ThemePresetCards } from "./react/ThemePresetCards";
export { ThemeEditor, type ThemeEditorValue } from "./react/ThemeEditor";
export { applyCssVars, readPreference, writePreference, subscribePreference } from "./preference";
