"use client";

import { useLanguage } from "@/i18n/useLanguage";
import type { TKey, TValues } from "@/i18n/translate";

/** Translated text for server-rendered dashboard pages (the language is only known in the browser). */
export function T({ k, values }: { k: TKey; values?: TValues }) {
  const { t } = useLanguage();
  return <>{t(k, values)}</>;
}
