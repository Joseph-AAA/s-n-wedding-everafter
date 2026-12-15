"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { navigateToInvitation, peekIncomingSection, sections, scrollToSection, type SectionId } from "@/lib/sections";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { useT } from "@/i18n/useLanguage";

/**
 * Tracks which section is in view. A clicked item is highlighted immediately
 * and the observer is paused until the smooth scroll settles — otherwise
 * sections at the very bottom (RSVP / Venue share one row) could never win.
 */
function useActiveSection(): [SectionId, (id: SectionId) => void] {
  // Arriving from another page's navbar: highlight that section straight away.
  const [arriving] = useState(() => peekIncomingSection());
  const [active, setActive] = useState<SectionId>(arriving ?? "invitation");
  const lockedRef = useRef(arriving !== null);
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
    if (lockedRef.current) {
      // Hold the arrival highlight until the landing scroll has settled.
      unlockTimer.current = window.setTimeout(() => (lockedRef.current = false), 1400);
    }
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

/**
 * Navigation shared by the invitation ("/") and the dedicated pages.
 * Every item scrolls to its section of the invitation; the full pages
 * (/families, /our-story, /gallery, /rsvp) open from the buttons inside
 * those sections. `page` names the dedicated page being shown (e.g.
 * "families"): that item stays highlighted and scrolls the page to the top,
 * while the other items lead back into the invitation.
 */
export function TopNav({ page }: { page?: SectionId } = {}) {
  const router = useRouter();
  const { t } = useT();
  const [observed, scrollSelect] = useActiveSection();
  const active = page ?? observed;

  const select = useCallback(
    (id: SectionId) => {
      if (id === page) window.scrollTo({ top: 0, behavior: "smooth" });
      else if (page) navigateToInvitation(router.push, id);
      else scrollSelect(id);
    },
    [page, router, scrollSelect],
  );

  return (
    <>
      <SiteHeader
        onLogoClick={() => (page ? navigateToInvitation(router.push) : select("invitation"))}
        logoLabel={page ? t("common.backToInvitation") : undefined}
      >
        {(light) => (
            <nav aria-label={t("nav.label")} className="hidden items-center gap-0.5 lg:flex">
              {sections.map(({ id, Icon }) => {
                const isActive = active === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => select(id)}
                    aria-current={isActive ? (page ? "page" : "true") : undefined}
                    className={`relative flex items-center rounded-full px-3.5 py-1.5 font-display text-[15px] transition-colors ${
                      light ? "text-white hover:text-gold-light" : "text-cocoa hover:text-gold-deep"
                    } ${id === "invitation" ? "flex-row gap-2" : "flex-col gap-0.5"}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className={`absolute inset-0 rounded-full border ${light ? "border-gold-light/80 bg-white/10" : "border-line/70 bg-white/70"}`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <Icon size={id === "invitation" ? 18 : 20} className="relative" />
                    <span className="relative whitespace-nowrap leading-none">{t(`nav.full.${id}`)}</span>
                  </button>
                );
              })}
            </nav>
        )}
      </SiteHeader>

      {/* Mobile bottom navigation */}
      <nav
        aria-label={t("nav.label")}
        className="glass-cream fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-2xl border border-line/30 px-2 py-1.5 shadow-[0_8px_30px_color-mix(in_srgb,var(--ea-foreground,#785032)_22%,transparent)] lg:hidden"
        style={{ paddingBottom: "max(6px, env(safe-area-inset-bottom))" }}
      >
        {sections.map(({ id, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => select(id)}
              aria-current={isActive ? (page ? "page" : "true") : undefined}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 font-display text-[10.5px] transition-colors sm:text-[12px] ${
                isActive ? "text-gold-deep" : "text-cocoa-soft"
              }`}
            >
              {isActive && <motion.span layoutId="mnav-pill" className="absolute inset-0 rounded-xl bg-white/80" />}
              <Icon size={20} className="relative" />
              <span className="relative whitespace-nowrap">{t(`nav.short.${id}`)}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
