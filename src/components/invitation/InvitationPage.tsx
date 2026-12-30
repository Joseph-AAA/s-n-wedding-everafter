"use client";

import { motion } from "framer-motion";
import { TopNav } from "./TopNav";
import { HeroInvitation } from "./HeroInvitation";
import { Countdown } from "./Countdown";
import { WeddingDetails } from "./WeddingDetails";
import { DressCode } from "./DressCode";
import { FamiliesPreview } from "./FamiliesPreview";
import { StoryPreview } from "./StoryPreview";
import { GalleryPreview } from "./GalleryPreview";
import { RsvpVenue } from "./RsvpVenue";
import { Footer } from "./Footer";
import { Blessing } from "./Blessing";
import { wedding } from "@/data/wedding";

/** The full invitation experience revealed after the envelope opens. `quick`: a shorter fade, when coming from another page. */
export function InvitationPage({ quick = false }: { quick?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: quick ? 0.7 : 0.9, ease: "easeOut" }}
      className="relative min-h-screen overflow-x-clip"
      style={{
        background:
          "radial-gradient(ellipse 80% 40% at 50% 40%, rgba(255,250,244,.9), transparent 70%), linear-gradient(180deg, var(--ea-background,#f7e6dc) 0%, var(--ea-background-300,#fbefe7) 30%, var(--ea-background,#f8e6de) 60%, var(--ea-background,#f4dcd3) 100%)",
      }}
    >
      <TopNav />
      <main>
        <HeroInvitation />
        <Countdown />
        <WeddingDetails />
        <DressCode />
        {wedding.show.families && <FamiliesPreview />}
        <StoryPreview />
        <GalleryPreview />
        <RsvpVenue />
        {wedding.show.blessing && <Blessing />}
      </main>
      <Footer />
    </motion.div>
  );
}
