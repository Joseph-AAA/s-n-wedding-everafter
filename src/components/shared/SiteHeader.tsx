"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { MusicToggle } from "./MusicToggle";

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
 * Fixed top bar shared by the landing page and the invitation: transparent
 * with white text over the dusk sky, cream glass with cocoa text once scrolled.
 */
export function SiteHeader({ onLogoClick, logoLabel = "Back to top", children }: SiteHeaderProps) {
  const scrolled = useScrolled();
  const light = !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? "glass-cream shadow-[0_4px_24px_color-mix(in_srgb,var(--ea-foreground,#785032)_12%,transparent)]" : "bg-gradient-to-b from-[var(--ea-foreground,#5f4c68)]/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button type="button" onClick={onLogoClick} aria-label={logoLabel} className="pt-2">
          <Logo tone={light ? "light" : "dark"} size="sm" />
        </button>

        {children?.(light)}

        <div className="hidden sm:block">
          <MusicToggle tone={light ? "light" : "dark"} />
        </div>
        <div className="sm:hidden">
          <MusicToggle tone={light ? "light" : "dark"} compact />
        </div>
      </div>
    </header>
  );
}
