"use client";

import Link from "next/link";
import { ThemeEditor, ThemePresetCards, useTheme } from "@/theme-engine/client";
import { Logo } from "@/components/shared/Logo";
import { HeartDivider } from "@/components/shared/Ornaments";

/**
 * Theme Studio: the testing ground for the theme engine (and the starting
 * point for the future couple / studio dashboards, which will reuse the same
 * ThemeEditor but save to the database instead of this browser).
 */
export function ThemeStudio() {
  const { siteId, presets, active, published, preference, applyCustom, clearPreference } = useTheme();

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,var(--ea-background,#f7e6dc),var(--ea-background-300,#fbefe7))] px-4 pb-20 pt-10 text-cocoa">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-col items-center text-center">
          <Logo tone="dark" size="md" />
          <h1 className="mt-6 font-script text-[44px] leading-none sm:text-[54px]">Theme Studio</h1>
          <HeartDivider width={240} className="mt-2" />
          <p className="mt-3 max-w-xl font-display text-[18px] text-cocoa-soft">
            Try a theme across the whole invitation. Your choice is saved in this browser only; the published theme is{" "}
            <strong>{published.name}</strong>.
          </p>
          <Link href="/#invitation" className="mt-3 font-display text-[16px] text-gold-deep underline underline-offset-4">
            Back to the invitation
          </Link>
        </header>

        <section aria-labelledby="presets-heading" className="mt-10 rounded-2xl border border-line/40 bg-ivory/80 p-5 shadow-[0_8px_24px_rgba(120,80,50,.12)]">
          <h2 id="presets-heading" className="font-display text-[22px] font-semibold">
            Presets
          </h2>
          <p className="mt-1 font-display text-[16px] text-cocoa-soft">
            Showing now: <strong>{active.name}</strong>
            {preference ? " (your preview)" : " (published)"}
          </p>
          {preference && (
            <button type="button" onClick={clearPreference} className="mt-2 font-display text-[15px] text-gold-deep underline underline-offset-4">
              Reset to the published theme ({published.name})
            </button>
          )}
          <ThemePresetCards className="mt-4 font-display" label="Theme presets" />
        </section>

        <section aria-labelledby="editor-heading" className="mt-8 rounded-2xl border border-line/40 bg-ivory/80 p-5 font-display text-[16px] shadow-[0_8px_24px_rgba(120,80,50,.12)]">
          <h2 id="editor-heading" className="text-[22px] font-semibold">
            Custom colours
          </h2>
          <p className="mb-4 mt-1 text-cocoa-soft">
            Pick any colour or type a HEX value. The preview updates as you go; <em>Apply</em> shows it on the whole site.
          </p>
          <ThemeEditor
            // Re-mount when the applied theme changes so the editor starts from it.
            key={`${active.id}:${JSON.stringify(preference?.colors ?? {})}`}
            presets={presets}
            siteId={siteId}
            initial={{ themeId: preference?.themeId ?? published.id, colors: preference?.colors }}
            onApply={({ themeId, colors }) => applyCustom(themeId, colors ?? {})}
            applyClassName={applyButton}
            resetClassName={resetButton}
          />
        </section>
      </div>
    </main>
  );
}

/* Editor buttons: built from the theme tokens, so they follow every preset and custom theme. */
const buttonBase =
  "inline-flex h-11 items-center justify-center rounded-full px-6 font-display text-[16px] font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep";

/** Main action: filled with the theme's button colour. */
const applyButton = `${buttonBase} border border-[var(--ea-button-600,#8d5f2f)] bg-[var(--ea-button,#a5733d)] text-ivory shadow-[0_4px_12px_color-mix(in_srgb,var(--ea-button,#a5733d)_30%,transparent)]
  hover:-translate-y-0.5 hover:bg-[var(--ea-button-600,#8d5f2f)] hover:shadow-[0_8px_20px_color-mix(in_srgb,var(--ea-button,#a5733d)_40%,transparent)]
  active:translate-y-0 active:bg-[var(--ea-button-700,#74512b)] active:shadow-[0_2px_6px_color-mix(in_srgb,var(--ea-button,#a5733d)_35%,transparent)]
  disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:bg-[var(--ea-button,#a5733d)]`;

/** Secondary action: outline that fills with a light tint of the primary colour. */
const resetButton = `${buttonBase} border border-line/70 bg-transparent text-cocoa
  hover:-translate-y-0.5 hover:border-gold-deep hover:bg-[var(--ea-primary-100,#efe3d0)]
  active:translate-y-0 active:bg-[var(--ea-primary-200,#e4d0b1)]`;
