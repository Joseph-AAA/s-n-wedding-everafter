/**
 * EverAfter theme engine.
 *
 * Self-contained (React is the only dependency) and free of site-specific
 * content, so this folder can later move unchanged into a shared package
 * (e.g. `packages/theme-engine`). Host apps supply their own presets and map
 * their stylesheet onto the `--ea-*` CSS variables this engine writes.
 *
 * Server-safe exports live here; client components are in ./react.
 */
export * from "./types";
export * from "./color";
export * from "./resolve";
export * from "./tokens";
export { preferenceKey, preferenceBootScript } from "./preference";
export { ThemeHead } from "./react/ThemeHead";
export { ThemePreview } from "./react/ThemePreview";
