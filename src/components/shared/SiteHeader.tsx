"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { MusicToggle } from "./MusicToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useT } from "@/i18n/useLanguage";

/** True once the page has scrolled past `threshold` px. */
export function useScrolled(threshold = 40) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

interface SiteHeaderProps {
  onLogoClick: () => void;
  /** Accessible label for the logo button. */
  logoLabel?: string;
  /** Optional centre content (the invitation's section links). Receives the current tone. */
  children?: (light: boolean) => React.ReactNode;
}

/**
 * Top bar shared by the landing page and the invitation: transparent
 * with white text over the dusk sky, cream glass with cocoa text once scrolled.
 *
 * It sticks to the top (a zero-height sticky box) instead of being `fixed`: iPhones can slide fixed
 * bars down while scrolling. Place it first in the page, outside anything with overflow hidden.
 */
export function SiteHeader({ onLogoClick, logoLabel, children }: SiteHeaderProps) {
  const { t } = useT();
  const scrolled = useScrolled();
  // With the section links in the bar, the controls stay compact until there is room.
  const crowded = Boolean(children);
  const light = !scrolled;
  const tone = light ? "light" : "dark";

  return (
    <div className="sticky top-0 z-40 h-0">
    <header
      className={`absolute inset-x-0 top-0 transition-all duration-500 ${
        scrolled ? "glass-cream shadow-[0_4px_24px_color-mix(in_srgb,var(--ea-foreground,#785032)_12%,transparent)]" : "bg-gradient-to-b from-[var(--ea-foreground,#5f4c68)]/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button type="button" onClick={onLogoClick} aria-label={logoLabel ?? t("common.backToTop")} className="pt-2">
          <Logo tone={light ? "light" : "dark"} size="sm" />
        </button>

        {children?.(light)}

        <div className="flex items-center gap-2">
          <div className={crowded ? "hidden sm:block lg:hidden xl:block" : "hidden sm:block"}>
            <LanguageSwitcher tone={tone} />
          </div>
          <div className={crowded ? "sm:hidden lg:block xl:hidden" : "sm:hidden"}>
            <LanguageSwitcher tone={tone} compact />
          </div>
          <div className={crowded ? "hidden sm:block lg:hidden xl:block" : "hidden sm:block"}>
            <MusicToggle tone={tone} />
          </div>
          <div className={crowded ? "sm:hidden lg:block xl:hidden" : "sm:hidden"}>
            <MusicToggle tone={tone} compact />
          </div>
        </div>
      </div>
    </header>
    </div>
  );
}
