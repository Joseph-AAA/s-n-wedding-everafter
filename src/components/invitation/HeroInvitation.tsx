"use client";

import { motion, useReducedMotion } from "framer-motion";
import { brideFullName, groomFullName, wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { localize } from "@/i18n/translate";
import { formatDate } from "@/i18n/format";
import { SceneBackdrop } from "@/components/shared/SceneBackdrop";
import { Lantern } from "@/components/shared/Lantern";
import { WaxSeal } from "@/components/shared/WaxSeal";
import { BlossomBranch, FloralSpray } from "@/components/shared/Blossoms";
import { CornerFlourish, HeartDivider, Laurel } from "@/components/shared/Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;

/** Lines may break after "&", never inside a name. */
const wholeNames = (names = "") => names.split("& ").map((name) => name.replace(/ /g, "\u00a0")).join("& ");

/** A. Wedding introduction — the invitation card rising out of its envelope. */
export function HeroInvitation() {
  const reduce = useReducedMotion();
  const { t, tList, locale } = useT();
  const date = formatDate(wedding.event.date, locale);
  const latin = locale === "en" || locale === "ms";
  const message = tList("invitation.message");
  const groomParents = wholeNames(localize(wedding.familiesPage.groomFamily.parents, locale));
  const brideParents = wholeNames(localize(wedding.familiesPage.brideFamily.parents, locale));
  const parentsLine = "mx-auto mb-1 mt-2 block max-w-[26rem] text-balance text-[16px] font-medium not-italic leading-snug sm:text-[18px]";
  /** Burmese: break lines only between words (the browser has no Burmese word list). */
  const keepWords = (text: string) =>
    locale === "my"
      ? text.split(" ").flatMap((word, i) => [
          i > 0 ? " " : null, // the space stays outside, so the line can break there
          <span key={i} className="whitespace-nowrap">
            {word}
          </span>,
        ])
      : text;

  const item = (i: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14, filter: reduce ? "none" : "blur(5px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1, delay: 0.7 + i * 0.13, ease },
  });

  return (
    <section id="invitation" className="relative isolate overflow-hidden pb-10 pt-24 sm:pt-28" aria-label={t("invitation.sectionLabel")}>
      <SceneBackdrop horizon={68} lanterns={false} />
      {/* fade the scene into the cream content below */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--ea-background,#f7e6dc)]" />

      {/* Illuminated lanterns flanking the card */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[14%] z-[5] mx-auto flex max-w-6xl justify-between px-1 sm:px-6">
        <Lantern height={250} delay={0} className="origin-bottom scale-[.42] sm:scale-75 lg:scale-100 -ml-10 sm:ml-0" />
        <Lantern height={250} delay={1.1} className="origin-bottom scale-[.42] sm:scale-75 lg:scale-100 -mr-10 sm:mr-0" />
      </div>

      {/*
        The envelope reaches 120px below where the card used to end, so it reads as a
        deep envelope: 60px of that is the card itself, extended out of sight behind the
        pocket (so the card's bottom edge never shows inside the V), and 60px is this padding.
      */}
      <div className="relative z-10 mx-auto w-full max-w-[640px] px-3 pb-[60px] sm:px-0">
        {/* Back of the open envelope: exactly as tall as the front pocket, with the opened
            flap's angled corners sitting right on its top edge, so their slanted lines always
            end at the pocket's corners whatever the screen width. */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
          className="absolute inset-x-3 bottom-0 h-[calc(clamp(110px,26vw,170px)+120px)] sm:inset-x-0"
        >
          <div
            className="absolute inset-0 rounded-b-md shadow-[0_30px_50px_-20px_color-mix(in_srgb,var(--ea-foreground-700,#5a321e)_55%,transparent)]"
            style={{ background: "var(--ea-background,#f3e5d1)" }}
          />
          {/* opened flap corners peeking beside the card (1px overlap so no hairline shows) */}
          <svg viewBox="0 0 300 40" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[calc(100%-1px)] h-[clamp(40px,8vw,62px)] w-full">
            <path d="M0 40 18 0H282L300 40Z" style={{ fill: "var(--ea-background,#f3e5d1)" }} />
            <path d="M0 40 18 0H282L300 40" fill="none" strokeWidth="1" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
          </svg>
        </motion.div>

        {/* The invitation card */}
        <motion.article
          initial={{ opacity: 0, y: reduce ? 0 : 140 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.2, ease }}
          className="relative z-10 mx-[4%] rounded-[10px] paper-texture px-5 pb-[calc(clamp(88px,22vw,140px)+60px)] pt-9 text-center shadow-[0_18px_40px_-12px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_45%,transparent)] sm:px-12 sm:pt-11"
        >
          <div className="pointer-events-none absolute inset-[8px] rounded-[6px] border border-line/45" />
          <CornerFlourish size={56} className="absolute left-2 top-2" />
          <CornerFlourish size={56} className="absolute right-2 top-2 rotate-90" />

          {/* Bible verse chosen by the couple (from her printed card); hidden if the text is empty. */}
          {t("invitation.verse") && (
            <motion.figure {...item(0)} className="mx-auto mb-4 max-w-[30rem]">
              {/* Only Latin text is set in italics (Burmese and Chinese have none; the browser would fake a slant). */}
              <blockquote className={`font-display text-[15px] leading-snug text-cocoa sm:text-[17px] ${latin ? "italic" : "leading-relaxed"}`}>
                “{keepWords(t("invitation.verse"))}”
              </blockquote>
              <figcaption className={`mt-1 font-display text-[13px] text-gold-deep sm:text-[14px] ${latin ? "italic" : ""}`}>{t("invitation.verseRef")}</figcaption>
            </motion.figure>
          )}
          {t("invitation.cordiallyInvited") && (
            <motion.p {...item(0)} className="font-display text-[11px] uppercase tracking-invite text-cocoa sm:text-[13px]">
              {t("invitation.cordiallyInvited")}
            </motion.p>
          )}
          <motion.p {...item(1)} className="mt-1 font-script text-[34px] text-gold-deep sm:text-[44px]">
            {t("invitation.weddingOf")}
          </motion.p>

          <motion.div {...item(2)} className="relative flex items-center justify-center">
            <Laurel size={92} className="absolute -left-3 top-[55%] hidden -translate-y-1/2 sm:block" />
            <h1 className="font-display font-semibold italic leading-[1.08] text-cocoa-gradient">
              {groomParents && (
                <span className={parentsLine}>{t("invitation.sonOf", { parents: groomParents })}</span>
              )}
              <span className="block text-[30px] sm:text-[44px]">{groomFullName}</span>
              <span className="block font-script text-[30px] font-normal not-italic text-gold-deep sm:text-[38px]">&amp;</span>
              {brideParents && (
                <span className={parentsLine}>{t("invitation.daughterOf", { parents: brideParents })}</span>
              )}
              <span className="block text-[30px] sm:text-[44px]">{brideFullName}</span>
            </h1>
            <Laurel size={92} flip className="absolute -right-3 top-[55%] hidden -translate-y-1/2 sm:block" />
          </motion.div>

          <motion.div {...item(3)}>
            <HeartDivider width={280} className="mx-auto mt-3" />
          </motion.div>

          {message.length > 0 && (
            <motion.div {...item(4)} className="mt-3 space-y-0.5 text-balance font-display text-[16px] leading-snug text-cocoa sm:text-[18px]">
              {message.map((line) => (
                <p key={line}>{keepWords(line)}</p>
              ))}
            </motion.div>
          )}

          <motion.div {...item(5)} className="mt-5 flex items-center justify-center gap-4 font-display text-cocoa sm:gap-6">
            <span className="text-lg tracking-[0.2em] sm:text-xl">{date.weekdayShort}</span>
            <span className="h-10 w-px bg-gold/60" />
            <span className="text-5xl font-medium leading-none sm:text-6xl">{date.day}</span>
            <span className="h-10 w-px bg-gold/60" />
            <span className="text-lg tracking-[0.2em] sm:text-xl">{date.monthShort}</span>
          </motion.div>
          <motion.p {...item(6)} className="mt-1 flex items-center justify-center gap-3 font-display text-lg tracking-[0.3em] text-cocoa">
            <span className="h-px w-6 bg-gold/60" />
            {date.year}
            <span className="h-px w-6 bg-gold/60" />
          </motion.p>

          {/* blossoms on the card's top-left corner */}
          <div className="pointer-events-none absolute left-[-20%] top-[-11%] w-[36%] origin-top-right animate-sway sm:left-[-17%]">
            <BlossomBranch width={240} flip className="h-auto w-full -rotate-[24deg]" />
          </div>
        </motion.article>

        {/* Front pocket of the envelope */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
          className="absolute inset-x-3 bottom-0 z-20 h-[calc(clamp(110px,26vw,170px)+120px)] sm:inset-x-0"
        >
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full drop-shadow-[0_-3px_6px_color-mix(in_srgb,var(--ea-foreground,#6e4628)_16%,transparent)]">
            <defs>
              <linearGradient id="hero-pocket" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" style={{ stopColor: "var(--ea-background-200,#fbf3e7)" }} />
                <stop offset="1" style={{ stopColor: "var(--ea-background,#efdcc4)" }} />
              </linearGradient>
            </defs>
            <path d="M0 0 150 62 300 0V100H0Z" fill="url(#hero-pocket)" />
            <path d="M0 0 150 62 300 0" fill="none" stroke="url(#gold-metal-h)" strokeWidth="1.4" />
            <path d="M0 100 120 70M300 100 180 70" strokeWidth=".6" opacity=".7" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
            <path d="M1.5 0V98.5H298.5V0" fill="none" strokeWidth="1.2" opacity=".7" style={{ stroke: "var(--ea-primary,#c9a063)" }} />
          </svg>
          {/* ribbon + seal at the point of the V */}
          <div className="absolute left-1/2 top-[62%] w-[34%] -translate-x-1/2 -translate-y-1/2">
            <svg viewBox="0 0 200 80" className="absolute left-1/2 top-[60%] w-[150%] -translate-x-1/2 overflow-visible">
              <path d="M95 20 30 78h22l52-50Z" fill="url(#satin)" strokeWidth=".7" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
              <path d="M105 20l65 58h-22L96 28Z" fill="url(#satin)" strokeWidth=".7" style={{ stroke: "var(--ea-primary-300,#d9bf8f)" }} />
            </svg>
            <motion.div
              initial={{ scale: reduce ? 1 : 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.2, ease }}
              className="relative mx-auto w-[66%]"
            >
              <WaxSeal size={140} className="h-auto w-full" />
            </motion.div>
          </div>
          <FloralSpray width={240} className="absolute -right-[6%] -top-[23%] h-auto w-[40%] animate-sway" flip />
        </motion.div>
      </div>
    </section>
  );
}
