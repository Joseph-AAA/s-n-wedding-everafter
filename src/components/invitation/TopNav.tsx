"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { sections, scrollToSection, type SectionId } from "@/lib/sections";
import { Logo } from "@/components/shared/Logo";
import { MusicToggle } from "@/components/shared/MusicToggle";

/**
 * Tracks which section is in view. A clicked item is highlighted immediately
 * and the observer is paused until the smooth scroll settles — otherwise
 * sections at the very bottom (RSVP / Venue share one row) could never win.
 */
function useActiveSection(): [SectionId, (id: SectionId) => void] {
  const [active, setActive] = useState<SectionId>("invitation");
  const lockedRef = useRef(false);
  const unlockTimer = useRef<number | null>(null);

  const scheduleUnlock = useCallback(() => {
    if (unlockTimer.current) window.clearTimeout(unlockTimer.current);
    unlockTimer.current = window.setTimeout(() => (lockedRef.current = false), 250);
  }, []);

  const select = useCallback(
    (id: SectionId) => {
      lockedRef.current = true;
      setActive(id);
      scrollToSection(id);
      scheduleUnlock(); // released 250ms after the last scroll event
    },
    [scheduleUnlock],
  );

  useEffect(() => {
    const onScroll = () => lockedRef.current && scheduleUnlock();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (unlockTimer.current) window.clearTimeout(unlockTimer.current);
    };
  }, [scheduleUnlock]);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        if (lockedRef.current) return;
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id as SectionId);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return [active, select];
}

export function TopNav() {
  const [active, select] = useActiveSection();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const light = !scrolled; // white text over the dusk sky, cocoa once on cream glass

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled ? "glass-cream shadow-[0_4px_24px_rgba(120,80,50,.12)]" : "bg-gradient-to-b from-[#5f4c68]/45 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button type="button" onClick={() => select("invitation")} aria-label="Back to top" className="pt-2">
            <Logo tone={light ? "light" : "dark"} size="sm" />
          </button>

          <nav aria-label="Invitation sections" className="hidden items-center gap-0.5 lg:flex">
            {sections.map(({ id, label, Icon }) => {
              const isActive = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => select(id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative flex items-center rounded-full px-3.5 py-1.5 font-display text-[15px] transition-colors ${
                    light ? "text-white hover:text-gold-light" : "text-cocoa hover:text-gold-deep"
                  } ${id === "invitation" ? "flex-row gap-2" : "flex-col gap-0.5"}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className={`absolute inset-0 rounded-full border ${light ? "border-gold-light/80 bg-white/10" : "border-gold/70 bg-white/70"}`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon size={id === "invitation" ? 18 : 20} className="relative" />
                  <span className="relative leading-none">{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden sm:block">
            <MusicToggle tone={light ? "light" : "dark"} />
          </div>
          <div className="sm:hidden">
            <MusicToggle tone={light ? "light" : "dark"} compact />
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Invitation sections"
        className="glass-cream fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-2xl border border-gold/30 px-2 py-1.5 shadow-[0_8px_30px_rgba(120,80,50,.22)] lg:hidden"
        style={{ paddingBottom: "max(6px, env(safe-area-inset-bottom))" }}
      >
        {sections.map(({ id, label, shortLabel, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => select(id)}
              aria-current={isActive ? "true" : undefined}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 font-display text-[10.5px] transition-colors sm:text-[12px] ${
                isActive ? "text-gold-deep" : "text-cocoa-soft"
              }`}
            >
              {isActive && <motion.span layoutId="mnav-pill" className="absolute inset-0 rounded-xl bg-white/80" />}
              <Icon size={20} className="relative" />
              <span className="relative whitespace-nowrap">{shortLabel ?? label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
