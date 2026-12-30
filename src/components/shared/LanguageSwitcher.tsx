"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { languageCatalog, type LocaleCode } from "@/i18n/config";
import { useLanguage } from "@/i18n/useLanguage";
import { CheckIcon, ChevronRightIcon, GlobeIcon } from "./Icons";

interface LanguageSwitcherProps {
  /** "light" over the dusk sky, "dark" on cream — same tones as the music button. */
  tone?: "light" | "dark";
  /** Show the short name (e.g. "EN") instead of the full native name. */
  compact?: boolean;
}

/**
 * Globe button + dropdown listing this wedding's languages in their own
 * script. Switching is instant (no reload) and remembered on this device.
 * Keyboard: arrows / Home / End move, Enter or Space choose, Esc closes.
 */
export function LanguageSwitcher({ tone = "light", compact = false }: LanguageSwitcherProps) {
  const { locale, enabled, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  // The menu normally hangs from the button's right edge. When that would run
  // off the screen (the dashboard header wraps on phones and moves the button
  // left), it is shifted sideways so all of it stays visible.
  const [menuLeft, setMenuLeft] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const current = languageCatalog[locale];

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Focus the current language when the menu opens.
  useEffect(() => {
    if (open) itemRefs.current[Math.max(0, enabled.indexOf(locale))]?.focus();
  }, [open, enabled, locale]);

  // Close on outside click / tap.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close]);

  const choose = (code: LocaleCode) => {
    setLocale(code);
    close();
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const move = (to: number) => {
      e.preventDefault();
      items[(to + items.length) % items.length]?.focus();
    };
    if (e.key === "ArrowDown") move(i + 1);
    else if (e.key === "ArrowUp") move(i - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") close(false);
  };

  const colors =
    tone === "light"
      ? "border-white/60 text-white hover:bg-white/15 shadow-[0_0_18px_color-mix(in_srgb,var(--ea-primary-100,#ffe6be)_25%,transparent)]"
      : "border-line/60 text-cocoa hover:bg-white/50 shadow-[0_2px_12px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_15%,transparent)]";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (!open) setMenuLeft(onScreenOffset(buttonRef.current));
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setMenuLeft(onScreenOffset(buttonRef.current));
            setOpen(true);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${t("common.chooseLanguage")}: ${current.nativeName}`}
        className={`inline-flex h-10 items-center gap-1.5 rounded-full border bg-white/5 px-3 backdrop-blur-sm transition-all duration-300 ${colors}`}
      >
        <GlobeIcon size={17} />
        <span lang={current.htmlLang} className="whitespace-nowrap font-display text-[15px] font-medium leading-none tracking-wide">
          {compact ? current.shortName : current.nativeName}
        </span>
        <ChevronRightIcon size={14} className={`transition-transform duration-300 ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label={t("common.language")}
            onKeyDown={onMenuKey}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={menuLeft === null ? undefined : { left: menuLeft }}
            className={`absolute top-full z-50 ${menuLeft === null ? "right-0 origin-top-right" : "origin-top"} bg-[color-mix(in_srgb,var(--ea-background-100,#fffaf4)_97%,transparent)] backdrop-blur-md mt-2 w-[min(15rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-line/40 p-1.5 shadow-[0_14px_36px_-10px_color-mix(in_srgb,var(--ea-foreground,#785032)_40%,transparent)]`}
          >
            {enabled.map((code, i) => {
              const lang = languageCatalog[code];
              const selected = code === locale;
              return (
                <button
                  key={code}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => choose(code)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-offset-[-2px] ${
                    selected ? "bg-white/90 text-cocoa" : "text-cocoa hover:bg-white/70"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span lang={lang.htmlLang} className={`block font-display text-[17px] leading-[1.7] [font-size-adjust:0.42] ${selected ? "font-semibold" : ""}`}>
                      {lang.nativeName}
                    </span>
                    {lang.englishName !== lang.nativeName && (
                      <span lang="en" className="block font-display text-[13px] leading-[1.7] [font-size-adjust:0.42] text-cocoa-soft">
                        {lang.englishName}
                      </span>
                    )}
                  </span>
                  {selected && <CheckIcon size={18} className="shrink-0 text-gold-deep" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Where the menu should start, relative to the button, so it fits on screen
 * with an 8px margin. null = the usual place (lined up with the button's right edge).
 */
function onScreenOffset(button: HTMLElement | null): number | null {
  if (!button) return null;
  const margin = 8;
  const menuWidth = Math.min(240, window.innerWidth - 24); // matches w-[min(15rem,calc(100vw-1.5rem))]
  const rect = button.getBoundingClientRect();
  const usual = rect.right - menuWidth;
  const fitted = Math.min(Math.max(usual, margin), window.innerWidth - menuWidth - margin);
  return fitted === usual ? null : fitted - rect.left;
}
