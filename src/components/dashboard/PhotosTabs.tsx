"use client";

import { useState } from "react";

/** Switches the Photos page between the gallery and the fixed page photos. */
export function PhotosTabs({ gallery, pages }: { gallery: React.ReactNode; pages: React.ReactNode }) {
  const [tab, setTab] = useState<"gallery" | "pages">("gallery");
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Photos</h1>
      <div role="tablist" aria-label="Photo sections" className="mt-3 inline-flex rounded-full border border-line/30 bg-white p-1">
        {(
          [
            ["gallery", "Gallery"],
            ["pages", "Story & Families"],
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
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4">{tab === "gallery" ? gallery : pages}</div>
    </div>
  );
}
