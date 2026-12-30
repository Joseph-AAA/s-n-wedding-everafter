"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { LandingPage } from "./landing/LandingPage";
import { InvitationPage } from "./invitation/InvitationPage";
import { FallingPetals } from "./shared/FallingPetals";
import { clearIncomingSection, glideToSection, LOOK, peekIncomingSection, recoverIncomingSection, scrollToSection, SECTION_EVENT, type SectionId } from "@/lib/sections";

type View = "landing" | "invitation";
const HASH = "#invitation";

/**
 * Switches between the envelope landing and the invitation without a page
 * reload. The invitation view is reflected in the URL hash so the browser
 * Back button returns to the envelope, and a shared link to /#invitation
 * opens straight into the invitation.
 */
export function Experience() {
  // Arriving from another page's nav (e.g. /families) opens straight into the invitation.
  const [view, setView] = useState<View>(() => (peekIncomingSection() ? "invitation" : "landing"));
  const [pendingSection, setPendingSection] = useState<SectionId | null>(() => {
    const s = peekIncomingSection();
    return s && s !== "invitation" ? s : null;
  });
  // Coming back from another page shows its top, then glides to the section; after the
  // envelope opens, the invitation fades in first and then glides there.
  const [arrivedFromPage, setArrivedFromPage] = useState(() => peekIncomingSection() !== null);

  // The same, when the browser had to load this page from scratch: the server's envelope
  // (kept hidden by <ArrivalHead>) is swapped for the invitation before anything is seen.
  const [reloaded, setReloaded] = useState(false);
  useLayoutEffect(() => {
    if (recoverIncomingSection()) {
      const s = peekIncomingSection();
      window.history.replaceState(null, "", HASH);
      setReloaded(true);
      setArrivedFromPage(true);
      setPendingSection(s === "invitation" ? null : s);
      setView("invitation");
    } else {
      // Another menu item was tapped while this page was being prepared: go there instead.
      const latest = peekIncomingSection();
      if (latest) setPendingSection(latest === "invitation" ? null : latest);
    }
    document.documentElement.removeAttribute("data-ea-arriving");
  }, []);

  // Once the invitation has read it.
  useEffect(() => {
    if (view === "invitation") clearIncomingSection();
  }, [view]);

  useEffect(() => {
    const sync = () => setView(window.location.hash === HASH ? "invitation" : "landing");
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const handleOpened = useCallback((target?: SectionId) => {
    window.history.pushState({ view: "invitation" }, "", HASH);
    window.scrollTo({ top: 0, behavior: "instant" });
    setPendingSection(target ?? null);
    setView("invitation");
  }, []);

  // After the invitation mounts, go to the section chosen on the landing
  // previews or in another page's navbar. A layout effect, so that a tap is heard from the
  // very moment the page shows.
  useLayoutEffect(() => {
    if (view !== "invitation" || !pendingSection) return;
    if (arrivedFromPage) {
      // Show the top of the invitation for a moment, then glide down to the section.
      const target = pendingSection;
      window.scrollTo({ top: 0, behavior: "instant" });
      let stopGlide = () => {};
      // Arrived: forget the section (this also runs the clean-up below).
      const finish = () => setPendingSection(null);
      const begin = window.setTimeout(() => (stopGlide = glideToSection(target, finish)), LOOK);
      // The guest scrolls, or picks another section: stop at once. A plain tap doesn't count, as it
      // may be a menu tap that fell just between the two pages.
      const takeOver = () => {
        window.clearTimeout(begin);
        stopGlide();
        finish();
      };
      const events = ["wheel", "touchmove", "keydown", SECTION_EVENT];
      events.forEach((e) => window.addEventListener(e, takeOver, { passive: true }));
      return () => {
        window.clearTimeout(begin);
        stopGlide();
        events.forEach((e) => window.removeEventListener(e, takeOver));
      };
    }
    const id = window.setTimeout(() => {
      scrollToSection(pendingSection);
      setPendingSection(null);
    }, 900);
    return () => window.clearTimeout(id);
  }, [view, pendingSection, arrivedFromPage]);

  useEffect(() => {
    if (view === "landing") window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  return (
    <>
      <FallingPetals density={view === "landing" ? 1 : 0.6} />
      <AnimatePresence key={reloaded ? "reloaded" : "first"} mode="wait">
        {view === "landing" ? <LandingPage key="landing" onOpened={handleOpened} /> : <InvitationPage key="invitation" quick={arrivedFromPage} />}
      </AnimatePresence>
    </>
  );
}
