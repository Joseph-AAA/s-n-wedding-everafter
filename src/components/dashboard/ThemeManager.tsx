"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ThemeEditor, ThemePresetCards, useTheme } from "@/theme-engine/client";
import { publishTheme } from "@/app/dashboard/actions";
import type { ThemeColors } from "@/theme-engine";

/**
 * The couple's theme: try presets or custom colours as a private preview
 * (this browser only, across the whole site), then publish for every guest.
 */
export function ThemeManager({ publishedThemeId, publishedColors }: { publishedThemeId: string; publishedColors?: Partial<ThemeColors> }) {
  const { siteId, presets, active, published, preference, applyCustom, clearPreference } = useTheme();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const router = useRouter();

  // Something different from the published theme is being previewed.
  const previewing = preference !== null && (active.custom || active.id !== published.id || published.custom);

  function publish() {
    if (!preference) return;
    const { themeId, colors } = preference;
    setMessage(null);
    startTransition(async () => {
      try {
        await publishTheme(themeId, colors);
        clearPreference(); // now the published theme itself
        router.refresh();
        setMessage({ tone: "ok", text: "Published! Every guest now sees this theme." });
      } catch {
        setMessage({ tone: "error", text: "The theme couldn't be published. Please try again." });
      }
    });
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Theme</h1>
      <p className="text-sm text-cocoa-soft">
        Choose your website&apos;s colours. Trying a theme only changes it for you, in this browser, until you publish it.
      </p>

      {/* Status + actions */}
      <div className="dash-card z-20 mt-5 flex flex-wrap items-center gap-3 !bg-ivory p-4 md:sticky md:top-[72px]">
        <div className="min-w-0 basis-full text-sm md:basis-0 md:flex-1">
          <p>
            Guests see: <strong>{published.name}</strong>
          </p>
          {previewing ? (
            <p className="text-gold-deep">
              You&apos;re previewing: <strong>{active.name}</strong> (only you can see this)
            </p>
          ) : (
            <p className="text-cocoa-soft">Pick a theme below to preview it.</p>
          )}
        </div>
        {previewing && (
          <>
            <a href="/#invitation" target="_blank" rel="noopener" className="dash-btn dash-btn-ghost">
              See it on the website ↗
            </a>
            <button type="button" onClick={clearPreference} disabled={pending} className="dash-btn dash-btn-outline">
              Discard
            </button>
            <button type="button" onClick={publish} disabled={pending} className="dash-btn dash-btn-primary">
              {pending ? "Publishing…" : "Publish for all guests"}
            </button>
          </>
        )}
      </div>
      {message && (
        <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm ${message.tone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
          {message.text}
        </p>
      )}

      <section aria-labelledby="presets-heading" className="dash-card mt-5 p-5">
        <h2 id="presets-heading" className="font-display text-xl font-semibold">
          Designs
        </h2>
        <p className="mb-4 text-sm text-cocoa-soft">Five ready-made colour themes, each matched to the invitation&apos;s artwork.</p>
        <ThemePresetCards className="font-display" label="Theme designs" />
      </section>

      <section aria-labelledby="custom-heading" className="dash-card mt-5 p-5 font-display text-[16px]">
        <h2 id="custom-heading" className="text-xl font-semibold">
          Custom colours
        </h2>
        <p className="mb-4 mt-1 font-body text-sm text-cocoa-soft">
          Start from a design and change any colour. <em>Apply</em> previews it for you; then publish it above.
        </p>
        <ThemeEditor
          key={`${active.id}:${JSON.stringify(preference?.colors ?? {})}`}
          presets={presets}
          siteId={siteId}
          initial={preference ? { themeId: preference.themeId, colors: preference.colors } : { themeId: publishedThemeId, colors: publishedColors }}
          onApply={({ themeId, colors }) => applyCustom(themeId, colors ?? {})}
          applyLabel="Apply (preview)"
          applyClassName="dash-btn dash-btn-primary"
          resetClassName="dash-btn dash-btn-outline"
        />
      </section>
    </div>
  );
}
