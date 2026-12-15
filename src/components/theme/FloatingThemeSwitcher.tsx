"use client";

import { useState } from "react";
import Link from "next/link";
import { ThemeSwitcher } from "@/theme-engine/client";

/**
 * Testing tool: a small floating control to switch the whole site's theme
 * live. Shown only when enabled in src/theme/site.ts (development builds, or
 * NEXT_PUBLIC_THEME_SWITCHER=1). The choice is this browser's preference only.
 */
export function FloatingThemeSwitcher() {
  const [open, setOpen] = useState(false);
  return (
    <div data-theme-switcher className="fixed bottom-24 left-3 z-[60] font-display text-[14px] lg:bottom-20 lg:left-4">
      {open ? (
        <div className="glass-cream w-[260px] rounded-2xl border border-line/50 p-3 text-cocoa shadow-[0_10px_30px_rgba(60,40,30,.25)]">
          <div className="mb-2 flex items-center justify-between">
            <strong className="text-[15px]">Theme (testing)</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close theme switcher" className="rounded-full px-2 text-[18px] leading-none">
              ×
            </button>
          </div>
          <ThemeSwitcher
            label="Site theme"
            buttonClassName="rounded-full border border-line/60 bg-white/70 px-3 py-1 data-[selected]:border-gold-deep data-[selected]:bg-white data-[selected]:font-semibold"
          />
          <Link href="/theme-studio" className="mt-2 inline-block text-gold-deep underline underline-offset-2">
            Custom colours…
          </Link>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open theme switcher"
          className="glass-cream flex h-11 w-11 items-center justify-center rounded-full border border-line/60 text-[20px] text-cocoa shadow-[0_6px_18px_rgba(60,40,30,.22)]"
        >
          <span aria-hidden="true">🎨</span>
        </button>
      )}
    </div>
  );
}
