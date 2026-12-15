"use client";

import { useContext } from "react";
import { LanguageContext, type LanguageContextValue } from "./LanguageProvider";

/** The guest's language, the switcher and the translation functions. */
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}

/** Shorthand for components that only need `t` / `tList` / `locale`. */
export function useT() {
  const { t, tList, locale } = useLanguage();
  return { t, tList, locale };
}
