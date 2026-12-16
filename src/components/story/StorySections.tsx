"use client";

import type { ComponentType } from "react";
import { wedding, type WeddingPhoto } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { formatDate } from "@/i18n/format";
import { localize } from "@/i18n/translate";
import { Reveal } from "@/components/shared/Reveal";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { FloralSpray } from "@/components/shared/Blossoms";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import { FamilyIcon, HeartIcon, HomeIcon, RingIcon } from "@/components/shared/Icons";
import { usePagePhoto } from "@/components/shared/PagePhotos";
import type { PageSlotId } from "@/lib/photos/pageSlots";

/*
 * The Our Story page sections. Wording is translated (story.*); the couple's
 * milestone details come from `wedding.storyPage`; milestone
 * details the couple hasn't supplied yet show a soft "to be shared soon" line.
 */

const sp = wedding.storyPage;

type IconType = ComponentType<{ size?: number; className?: string }>;
const icons: Record<string, IconType> = { met: FamilyIcon, closer: HeartIcon, proposal: RingIcon, next: HomeIcon };

/** Deterministic torn-paper edge for the intro strip (no randomness → no hydration mismatch). */
const tornEdge = (() => {
  const steps = 40;
  const top = Array.from({ length: steps + 1 }, (_, i) => `${(i / steps) * 100}% ${(i % 2 ? 3 : 0) + (i % 5 === 0 ? 2 : 0)}px`);
  const bottom = Array.from({ length: steps + 1 }, (_, i) => {
    const x = 100 - (i / steps) * 100;
    return `${x}% calc(100% - ${(i % 2 ? 0 : 3) + (i % 7 === 0 ? 2 : 0)}px)`;
  });
  return `polygon(${[...top, ...bottom].join(",")})`;
})();

/* ── Intro message under the hero ───────────────────────────────────────── */

export function StoryIntro() {
  const { t, tList } = useT();
  return (
    <section aria-label={t("story.introLabel")} className="relative z-10 -mt-14 px-4 sm:px-6">
      <Reveal className="mx-auto max-w-3xl drop-shadow-[0_10px_18px_color-mix(in_srgb,var(--ea-foreground,#785032)_18%,transparent)]">
        <div className="paper-texture flex items-center justify-center gap-3 px-5 py-7 sm:gap-6 sm:px-10" style={{ clipPath: tornEdge }}>
          <Laurel size={56} className="hidden shrink-0 -rotate-[60deg] sm:block" />
          <div className="text-center">
            <p className="font-script text-[24px] leading-snug text-cocoa sm:text-[32px]">
              {tList("story.intro").map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <HeartDivider width={160} className="mx-auto mt-2" />
          </div>
          <Laurel size={56} flip className="hidden shrink-0 rotate-[60deg] sm:block" />
        </div>
      </Reveal>
    </section>
  );
}

/* ── Timeline ───────────────────────────────────────────────────────────── */

export function StoryTimeline() {
  const { t, tList, locale } = useT();
  const weddingDate = formatDate(wedding.event.date, locale).long;
  return (
    <section aria-labelledby="timeline-heading" className="relative px-4 pt-14 sm:px-6">
      <h2 id="timeline-heading" className="sr-only">
        {t("story.timelineHeading")}
      </h2>
      <ol className="relative mx-auto max-w-6xl space-y-14 md:space-y-10">
        {/* the central gold line (left-aligned on phones) */}
        <span
          aria-hidden="true"
          className="absolute bottom-8 left-[27px] top-8 w-px -translate-x-1/2 bg-gradient-to-b from-gold/0 via-gold/70 to-gold/0 md:left-1/2"
        />
        {sp.milestones.map((m, i) => {
          const Icon = icons[m.id] ?? HeartIcon;
          const photoLeft = i % 2 === 0;
          const date = localize(m.date, locale) || (m.id === "next" ? weddingDate : "");
          const own = localize(m.text, locale) ?? [];
          const text = own.length ? own : m.id === "next" ? tList("story.milestones.next.text") : [];
          return (
            <li key={m.id} className="relative grid grid-cols-[54px_1fr] gap-x-4 md:grid-cols-[1fr_96px_1fr] md:items-center md:gap-x-6">
              <div className="row-span-2 flex justify-center md:col-start-2 md:row-span-1 md:row-start-1">
                <Marker Icon={Icon} delay={0.05} />
              </div>

              <Reveal
                delay={0.1}
                className={`col-start-2 pt-1 md:row-start-1 md:pt-0 ${photoLeft ? "md:col-start-3 md:text-left" : "md:col-start-1 md:text-right"}`}
              >
                <h3 className="font-script text-[36px] leading-tight text-cocoa sm:text-[42px]">{t(`story.milestones.${m.id}.title`)}</h3>
                {date ? (
                  <p className="font-display text-[19px] text-gold-deep">{date}</p>
                ) : (
                  <p className="font-display text-[17px] italic text-cocoa-soft/80">{t("story.dateSoon")}</p>
                )}
                <div className={`mt-2 max-w-md space-y-2 font-display text-[18px] leading-relaxed text-cocoa ${photoLeft ? "" : "md:ml-auto"}`}>
                  {text.length ? (
                    text.map((para) => <p key={para}>{para}</p>)
                  ) : (
                    <p className="italic text-cocoa-soft/90">{t("story.textSoon")}</p>
                  )}
                </div>
              </Reveal>

              <Reveal
                delay={0.2}
                className={`col-start-2 mt-6 md:row-start-1 md:mt-0 ${photoLeft ? "md:col-start-1" : "md:col-start-3"}`}
              >
                <Polaroid photo={m.photo} slot={`story-${m.id}` as PageSlotId} tilt={photoLeft ? -2.5 : 2.5} flowersLeft={photoLeft} />
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Marker({ Icon, delay }: { Icon: IconType; delay: number }) {
  return (
    <Reveal delay={delay} y={0} className="relative z-10">
      <span aria-hidden="true" className="absolute inset-[-6px] rounded-full bg-gold-light/40 blur-md animate-glow" />
      <span className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[linear-gradient(160deg,var(--ea-primary-200,#f1dcae),var(--ea-primary,#c9a063)_55%,var(--ea-primary-600,#a97c3c))] p-[2px] shadow-[0_6px_16px_color-mix(in_srgb,var(--ea-primary-700,#8c5a28)_30%,transparent)] md:h-16 md:w-16">
        <span className="flex h-full w-full items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fffaf2,var(--ea-background,#f6e6d0))] text-gold-deep">
          <Icon size={28} />
        </span>
      </span>
    </Reveal>
  );
}

/** Polaroid-style print with washi tape and a blossom spray on one corner. */
function Polaroid({ photo: placeholder, slot, tilt, flowersLeft }: { photo: WeddingPhoto; slot: PageSlotId; tilt: number; flowersLeft: boolean }) {
  const photo = usePagePhoto(slot, placeholder);
  return (
    <div className={`relative mx-auto w-full max-w-[400px] md:max-w-[420px] md:px-4 ${flowersLeft ? "md:mr-0" : "md:ml-0"}`}>
      <div
        className="relative bg-white p-2.5 pb-4 shadow-[0_16px_34px_-12px_color-mix(in_srgb,var(--ea-foreground-600,#5a3723)_40%,transparent)] transition-transform duration-500 hover:rotate-0 sm:p-3 sm:pb-5"
        style={{ transform: `rotate(${tilt}deg)` }}
      >
        <PhotoFrame photo={photo} sizes="(max-width: 768px) 90vw, 40vw" className="aspect-[4/3] w-full" />
        <span
          aria-hidden="true"
          className="absolute -top-3 left-1/2 h-6 w-24 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--ea-primary-200,#f1dcae)_85%,transparent),color-mix(in_srgb,var(--ea-primary-200,#e8cfa0)_75%,transparent))] shadow-[0_1px_3px_color-mix(in_srgb,var(--ea-foreground,#785032)_15%,transparent)]"
          style={{ transform: `translateX(-50%) rotate(${-tilt}deg)` }}
        />
      </div>
      <FloralSpray
        width={140}
        flip={!flowersLeft}
        className={`pointer-events-none absolute -bottom-6 h-auto w-[110px] animate-sway sm:w-[140px] ${flowersLeft ? "-left-4" : "-right-4"}`}
      />
    </div>
  );
}

/* ── Closing quote ──────────────────────────────────────────────────────── */

export function StoryClosing() {
  const { t, tList } = useT();
  return (
    <section aria-label={t("common.closingMessageLabel")} className="relative mt-20 overflow-hidden px-4 py-10 sm:px-6">
      <FloralSpray width={240} className="pointer-events-none absolute -left-10 bottom-0 h-auto w-[150px] animate-sway sm:w-[230px]" />
      <FloralSpray width={240} flip className="pointer-events-none absolute -right-10 bottom-0 h-auto w-[150px] animate-sway [animation-delay:-3.5s] sm:w-[230px]" />
      <Reveal className="relative mx-auto max-w-2xl text-center">
        <HeartDivider width={300} className="mx-auto" />
        <blockquote className="mt-5 rounded-[40px] border border-line/60 bg-[linear-gradient(160deg,rgba(255,252,247,.9),color-mix(in_srgb,var(--ea-background-200,#fcf0e8)_75%,transparent))] px-6 py-6 shadow-[0_12px_30px_-14px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] sm:rounded-full sm:px-12">
          <p className="font-script text-[26px] leading-snug text-cocoa sm:text-[34px]">
            <span aria-hidden="true" className="mr-1 font-display text-gold-deep">“</span>
            {tList("story.closingQuote").map((line, i) => (
              <span key={line}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
            <span aria-hidden="true" className="ml-1 font-display text-gold-deep">”</span>
          </p>
        </blockquote>
      </Reveal>
    </section>
  );
}
