"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { LandingPage } from "./landing/LandingPage";
import { InvitationPage } from "./invitation/InvitationPage";
import { FallingPetals } from "./shared/FallingPetals";
import { clearIncomingSection, peekIncomingSection, scrollToSection, type SectionId } from "@/lib/sections";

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
  // Coming back from another page lands on the section at once; after the
  // envelope opens, the invitation fades in first and then glides there.
  const [arrivedFromPage] = useState(() => peekIncomingSection() !== null);

  useEffect(() => {
    clearIncomingSection();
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
  // previews or in another page's navbar.
  useEffect(() => {
    if (view !== "invitation" || !pendingSection) return;
    if (arrivedFromPage) {
      // Land at once, and stay on the section while images and fonts above it
      // finish loading (the page is still fading in), unless the guest scrolls.
      const target = pendingSection;
      const land = () => scrollToSection(target, true);
      const frame = requestAnimationFrame(land);
      const ro = new ResizeObserver(land);
      ro.observe(document.body);
      const stop = () => {
        ro.disconnect();
        window.removeEventListener("wheel", stop);
        window.removeEventListener("touchstart", stop);
        window.removeEventListener("keydown", stop);
      };
      window.addEventListener("wheel", stop, { passive: true });
      window.addEventListener("touchstart", stop, { passive: true });
      window.addEventListener("keydown", stop);
      const done = window.setTimeout(() => {
        stop();
        setPendingSection(null);
      }, 1200);
      return () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(done);
        stop();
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
      <AnimatePresence mode="wait">
        {view === "landing" ? <LandingPage key="landing" onOpened={handleOpened} /> : <InvitationPage key="invitation" />}
      </AnimatePresence>
    </>
  );
}
