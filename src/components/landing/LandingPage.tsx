"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { brideFullName, groomFullName, wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { formatDate } from "@/i18n/format";
import { sections, type SectionId } from "@/lib/sections";
import { Logo } from "@/components/shared/Logo";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { useMusic } from "@/components/shared/MusicProvider";
import { SceneBackdrop } from "@/components/shared/SceneBackdrop";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import { ArrowRightIcon, EnvelopeIcon } from "@/components/shared/Icons";
import { Envelope } from "./Envelope";
import { Pedestal } from "./Pedestal";

const ease = [0.22, 1, 0.36, 1] as const;

interface LandingPageProps {
  /** Called once the opening animation has finished. */
  onOpened: (target?: SectionId) => void;
}

export function LandingPage({ onOpened }: LandingPageProps) {
  const [scope, animate] = useAnimate();
  const reduce = useReducedMotion();
  const { isPlaying, play } = useMusic();
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  // The S&N seal toggles the envelope open / closed as a preview.
  const [envOpen, setEnvOpen] = useState(false);
  const envOpenRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const { t: tr, locale } = useT();
  const date = formatDate(wedding.event.date, locale);

  const t = useCallback((seconds: number) => (reduce ? 0.01 : seconds), [reduce]);

  const startMusic = useCallback(() => {
    // Called from a click (a user gesture), so this is not autoplay.
    // Opening the seal / invitation always switches music on (the music button can turn it off again).
    if (wedding.music.startOnOpen && !isPlaying) play();
  }, [isPlaying, play]);

  /**
   * Turns the flap from one angle to another, deciding everything from the
   * actual angle on each frame: past 90° the flap slips behind the letter and
   * shows its lining instead of its outside, and its shadow deepens as it tilts.
   * (CSS backface-visibility flipped the wrong face while animating in Chrome,
   * which made the flap vanish at the start of opening.)
   */
  const turnFlap = useCallback(
    (from: number, to: number, duration: number, flapEase: [number, number, number, number]) => {
      const root = scope.current as HTMLElement;
      const flap = root.querySelector<HTMLElement>("[data-env-flap]");
      const outside = root.querySelector<SVGElement>("[data-env-flap-outside]");
      const lining = root.querySelector<SVGElement>("[data-env-flap-lining]");
      const shade = root.querySelector<SVGElement>("[data-env-flap-shade]");
      const apply = (angle: number) => {
        const folded = Math.abs(angle) > 90;
        if (flap) {
          // Fully closed: no transform at all, so phones draw the resting flap as a sharp,
          // flat image (a lingering 3D transform left its embossed leaves blurry until a scroll).
          flap.style.transform = angle === 0 ? "" : `rotateX(${angle}deg)`;
          flap.style.zIndex = folded ? "5" : "30";
        }
        if (outside) outside.style.opacity = folded ? "0" : "1";
        if (lining) lining.style.opacity = folded ? "1" : "0";
        if (shade) shade.style.opacity = String(Math.min(1, Math.abs(angle) / 90) * 0.25);
      };
      return animate(from, to, { duration, ease: flapEase, onUpdate: apply });
    },
    [animate, scope],
  );

  /** Seal pulses, ribbon slips away, flap swings open, letter rises. */
  const openEnvelope = useCallback(async () => {
    animate("[data-title]", { opacity: 0.25, filter: "blur(2px)" }, { duration: t(0.6) });
    animate("[data-env-ribbon]", { opacity: 0, scale: 0.92 }, { duration: t(0.45) });
    await animate("[data-env-seal]", { scale: [1, 1.14, 1] }, { duration: t(0.45), ease: "easeInOut" });
    // Exactly the closing motion in reverse (0° → −180°): the flap folds back over
    // the top edge, uncovering the letter from the middle up. A steady ease spreads
    // that reveal over the whole flip. (+180° was tried: its tip swings straight at
    // the guest and looks like it vanishes.)
    await turnFlap(0, -180, t(1.5), [0.37, 0, 0.63, 1]);
    await animate("[data-env-letter]", { y: "-62%", scale: 1.04 }, { duration: t(1.1), ease });
  }, [animate, t, turnFlap]);

  /** Exactly the reverse: letter slides back in, flap closes, ribbon returns. */
  const closeEnvelope = useCallback(async () => {
    // Same speed and pace as opening, so closing is its exact mirror.
    await animate("[data-env-letter]", { y: 0, scale: 1 }, { duration: t(1.1), ease });
    await turnFlap(-180, 0, t(1.5), [0.37, 0, 0.63, 1]);
    animate("[data-env-ribbon]", { opacity: 1, scale: 1 }, { duration: t(0.45) });
    animate("[data-title]", { opacity: 1, filter: "blur(0px)" }, { duration: t(0.6) });
    await animate("[data-env-seal]", { scale: [1, 1.1, 1] }, { duration: t(0.4), ease: "easeInOut" });
  }, [animate, t, turnFlap]);

  const toggleSeal = useCallback(async () => {
    if (busyRef.current || openingRef.current) return;
    busyRef.current = true;
    setBusy(true);
    if (envOpenRef.current) {
      await closeEnvelope();
      envOpenRef.current = false;
      setEnvOpen(false);
    } else {
      startMusic();
      await openEnvelope();
      envOpenRef.current = true;
      setEnvOpen(true);
    }
    busyRef.current = false;
    setBusy(false);
  }, [closeEnvelope, openEnvelope, startMusic]);

  const open = useCallback(
    async (target?: SectionId) => {
      if (openingRef.current || busyRef.current) return;
      openingRef.current = true;
      setOpening(true);
      startMusic();

      if (reduce) {
        await animate(scope.current, { opacity: 0 }, { duration: 0.35 });
        onOpened(target);
        return;
      }

      // Steady the envelope, open it (unless the seal already did), then lift away.
      animate("[data-env-float]", { y: 0 }, { duration: 0.3 });
      if (!envOpenRef.current) await openEnvelope();
      animate("[data-env-seal]", { opacity: 0, scale: 0.6 }, { duration: 0.4 });
      animate("[data-bloom]", { opacity: [0, 1] }, { duration: 0.7, ease: "easeOut" });
      await animate("[data-env-stage]", { scale: 1.6, y: "-12%" }, { duration: 0.75, ease: [0.6, 0, 0.4, 1] });
      onOpened(target);
    },
    [animate, onOpened, openEnvelope, reduce, scope, startMusic],
  );

  const reveal = (i: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18, filter: reduce ? "none" : "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1.1, delay: 0.25 + i * 0.18, ease },
  });

  return (
    <motion.main
      ref={scope}
      className="relative isolate min-h-[100svh] overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <SceneBackdrop horizon={62} />

      {/* warm bloom used at the end of the opening */}
      <div
        data-bloom
        className="pointer-events-none absolute inset-0 z-50 opacity-0"
        style={{ background: "radial-gradient(circle at 50% 55%, var(--ea-card,#fffaf0) 0%, var(--ea-background,#fbe9d3) 45%, var(--ea-background,#f4dccb) 100%)" }}
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col px-5 pb-8 pt-5 sm:px-8">
        {/* Header */}
        {/* Navbar — same fixed bar as the invitation page */}
        <SiteHeader onLogoClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

        {/* Title block */}
        <section data-title className="mt-[84px] flex flex-col items-center text-center text-white sm:mt-[88px]" aria-label={tr("invitation.sectionLabel")}>
          {tr("invitation.cordiallyInvited") && (
            <>
              <motion.p {...reveal(0)} className="font-display text-[11px] uppercase tracking-invite text-white/95 drop-shadow sm:text-sm">
                {tr("invitation.cordiallyInvited")}
              </motion.p>
              <motion.div {...reveal(0.5)} className="mt-2 w-full">
                <HeartDivider width={360} color="var(--ea-primary-100,#fbe6c0)" className="mx-auto" />
              </motion.div>
            </>
          )}
          <motion.p {...reveal(1)} className="mt-1 font-script text-[40px] leading-tight text-white drop-shadow-[0_2px_8px_color-mix(in_srgb,var(--ea-foreground-600,#6e3c28)_45%,transparent)] sm:text-[56px]">
            {tr("invitation.weddingOf")}
          </motion.p>

          <motion.div {...reveal(2)} className="relative mt-1 flex items-center justify-center gap-2 sm:gap-6">
            <Laurel size={150} color="var(--ea-primary-200,#f6dfb1)" className="hidden shrink-0 sm:block" />
            <h1 className="font-display font-medium italic leading-[1.05] text-white drop-shadow-[0_3px_10px_color-mix(in_srgb,var(--ea-accent-800,#64321e)_50%,transparent)]">
              <span className="block text-[34px] sm:text-[54px] lg:text-[62px]">{groomFullName}</span>
              <span className="my-[-0.1em] block font-script text-[46px] not-italic text-[var(--ea-primary-100,#ffe8bd)] drop-shadow-[0_0_12px_color-mix(in_srgb,var(--ea-primary-200,#ffdca0)_60%,transparent)] sm:text-[64px]">&amp;</span>
              <span className="block text-[34px] sm:text-[54px] lg:text-[62px]">{brideFullName}</span>
            </h1>
            <Laurel size={150} color="var(--ea-primary-200,#f6dfb1)" flip className="hidden shrink-0 sm:block" />
          </motion.div>

          <motion.p {...reveal(3)} className="mt-4 font-display text-lg uppercase tracking-[0.42em] text-white drop-shadow sm:text-2xl">
            {date.long}
          </motion.p>
          <motion.div {...reveal(3.5)} className="mt-2 w-full">
            <HeartDivider width={340} color="var(--ea-primary-100,#fbe6c0)" className="mx-auto" />
          </motion.div>
        </section>

        {/* Envelope on its pedestal */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.3, delay: 0.9, ease }}
          className="relative mx-auto mt-10 w-full max-w-[600px] sm:mt-12"
        >
          <div data-env-stage className="relative">
            <div data-env-float className={`relative z-10 ${opening ? "" : "animate-float"}`}>
              <div className="relative z-10 mx-auto w-[86%]">
                <Envelope isOpen={envOpen} onSealClick={toggleSeal} sealDisabled={busy || opening} />
              </div>
            </div>
            <Pedestal className="relative -mt-[9%] h-[clamp(70px,16vw,110px)] w-full" />
          </div>

          {/* Open Invitation CTA */}
          <div className="relative z-20 -mt-[clamp(28px,7vw,48px)] flex justify-center">
            <motion.button
              type="button"
              onClick={() => open()}
              disabled={opening}
              whileHover={reduce ? undefined : { scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full border-2 border-[var(--ea-primary-200,#f6d58e)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--ea-foreground,#785438)_88%,transparent),color-mix(in_srgb,var(--ea-foreground-600,#563a28)_92%,transparent))] px-8 font-display text-[22px] text-ivory shadow-[0_0_0_4px_color-mix(in_srgb,var(--ea-primary-200,#ffe2a0)_18%,transparent),0_0_28px_color-mix(in_srgb,var(--ea-primary-200,#ffce78)_65%,transparent),0_10px_30px_color-mix(in_srgb,var(--ea-heading-700,#3c1e0a)_40%,transparent)] backdrop-blur-sm transition-shadow duration-500 hover:shadow-[0_0_0_5px_color-mix(in_srgb,var(--ea-primary-200,#ffe2a0)_28%,transparent),0_0_44px_color-mix(in_srgb,var(--ea-primary-200,#ffce78)_90%,transparent),0_12px_34px_color-mix(in_srgb,var(--ea-heading-700,#3c1e0a)_45%,transparent)] sm:h-16 sm:px-12 sm:text-[26px]"
            >
              <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              <EnvelopeIcon size={26} className="relative" />
              <span className="relative">{tr("invitation.openInvitation")}</span>
              <ArrowRightIcon size={22} className="relative transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          </div>
        </motion.div>

        {/* Section previews */}
        <motion.nav
          aria-label={tr("nav.label")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.6 }}
          className="mx-auto mt-10 grid w-full max-w-3xl grid-cols-5 sm:mt-14"
        >
          {sections
            .filter((s) => s.inLandingPreview)
            .map(({ id, Icon }, i) => (
              <button
                key={id}
                type="button"
                onClick={() => open(id)}
                disabled={opening}
                className={`group flex flex-col items-center gap-2 px-1 py-2 text-white transition-colors hover:text-gold-light ${
                  i > 0 ? "border-l border-white/40" : ""
                }`}
              >
                <Icon size={30} className="drop-shadow-[0_1px_3px_color-mix(in_srgb,var(--ea-heading-600,#462328)_55%,transparent)] transition-transform duration-300 group-hover:-translate-y-0.5 sm:size-9" />
                <span className="font-display text-[12px] leading-tight drop-shadow-[0_1px_3px_color-mix(in_srgb,var(--ea-heading-600,#462328)_65%,transparent)] sm:text-[17px]">{tr(`nav.preview.${id}`)}</span>
              </button>
            ))}
        </motion.nav>

        {/* Footer brand */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.9 }}
          className="mt-auto flex flex-col items-center pt-12"
        >
          <Logo tone="light" size="lg" showSubtitle={false} showTagline />
          <HeartDivider width={260} color="var(--ea-primary-200,#f3d9a4)" className="mt-3" />
        </motion.footer>
      </div>
    </motion.main>
  );
}
