"use client";

import { useState } from "react";
import { useLanguage } from "@/i18n/useLanguage";

/** Switches the Photos page between the gallery and the fixed page photos. */
export function PhotosTabs({ gallery, pages }: { gallery: React.ReactNode; pages: React.ReactNode }) {
  const [tab, setTab] = useState<"gallery" | "pages">("gallery");
  const { t } = useLanguage();
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">{t("dashboard.photos.title")}</h1>
      <div role="tablist" aria-label={t("dashboard.photos.tabsLabel")} className="mt-3 inline-flex rounded-full border border-line/30 bg-white p-1">
        {(
          [
            ["gallery", "dashboard.photos.tabGallery"],
            ["pages", "dashboard.photos.tabPages"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${tab === id ? "bg-cocoa text-ivory" : "text-cocoa-soft hover:text-cocoa"}`}
          >
            {t(label)}
          </button>
        ))}
      </div>
      <div className="mt-4">{tab === "gallery" ? gallery : pages}</div>
    </div>
  );
}
