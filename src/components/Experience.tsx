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

  useEffect(() => {
    clearIncomingSection();
    const sync = () => setView(window.location.hash === HASH ? "invitation" : "landing");
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const handleOpened = useCallback((target?: SectionId) => {
    window.history.pushState({ view: "invitation" }, "", HASH);
    window.scrollTo({ top: 0 });
    setPendingSection(target ?? null);
    setView("invitation");
  }, []);

  // After the invitation mounts, jump to a section chosen from the landing previews.
  useEffect(() => {
    if (view !== "invitation" || !pendingSection) return;
    const id = window.setTimeout(() => {
      scrollToSection(pendingSection);
      setPendingSection(null);
    }, 900);
    return () => window.clearTimeout(id);
  }, [view, pendingSection]);

  useEffect(() => {
    if (view === "landing") window.scrollTo({ top: 0 });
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
