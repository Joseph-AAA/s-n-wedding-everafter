"use client";

import type { ComponentType, ReactNode } from "react";
import { wedding, type WeddingPhoto } from "@/data/wedding";
import { Reveal } from "@/components/shared/Reveal";
import { PhotoFrame } from "@/components/shared/PhotoFrame";
import { Blossom, FloralSpray } from "@/components/shared/Blossoms";
import { HeartDivider, Laurel } from "@/components/shared/Ornaments";
import { BookIcon, FamilyIcon, HomeIcon, UserIcon } from "@/components/shared/Icons";
import { useT } from "@/i18n/useLanguage";
import { localize } from "@/i18n/translate";
import { usePagePhoto } from "@/components/shared/PagePhotos";

/*
 * The Our Families page sections. Wording is translated (families.*); the
 * couple's own details come from `wedding.familiesPage`.
 * Details the couple hasn't supplied yet render as a soft "to be shared soon"
 * line — never as invented names or stories.
 */

const fp = wedding.familiesPage;

/** Shared card surface — ivory glass, fine gold border, soft shadow. */
const card =
  "relative rounded-[22px] border border-line/40 bg-[linear-gradient(160deg,rgba(255,252,247,.92),color-mix(in_srgb,var(--ea-background-200,#fcf0e8)_78%,transparent))] shadow-[0_14px_36px_-16px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)]";

/** The gold icon medallion used on the Wedding Details row. */
function IconBadge({ Icon, size = 22 }: { Icon: ComponentType<{ size?: number }>; size?: number }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line/40 bg-white/70 text-gold-deep shadow-[0_3px_10px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_12%,transparent)]">
      <Icon size={size} />
    </span>
  );
}

/** Shown in place of details the couple hasn't provided yet. */
function Pending({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-display italic text-cocoa-soft/90 ${className}`}>{children}</p>;
}

/* ── B. Parents ─────────────────────────────────────────────────────────── */

export function ParentsSection() {
  const { t, locale } = useT();
  const families = [
    { key: "groom", heading: t("families.groomFamily"), caption: t("families.groomParents"), parents: localize(fp.groomFamily.parents, locale) },
    { key: "bride", heading: t("families.brideFamily"), caption: t("families.brideParents"), parents: localize(fp.brideFamily.parents, locale) },
  ];
  return (
    <section aria-labelledby="parents-heading" className="relative px-4 pt-6 sm:px-6">
      <Reveal className="flex items-center justify-center gap-2 sm:gap-4">
        <Laurel size={46} className="shrink-0 -rotate-[60deg]" />
        <h2 id="parents-heading" className="text-center font-script text-[30px] leading-tight text-cocoa sm:text-[42px]">
          {t("families.parentsHeading")}
        </h2>
        <Laurel size={46} flip className="shrink-0 rotate-[60deg]" />
      </Reveal>

      <div className="mx-auto mt-10 grid max-w-5xl gap-10 md:grid-cols-2 md:gap-8">
        {families.map((f, i) => (
          <Reveal key={f.key} delay={i * 0.12} className={`${card} px-6 pb-8 pt-10 text-center`}>
            <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-gold-light/70 bg-[linear-gradient(180deg,var(--ea-primary,#c39158)_0%,var(--ea-primary-700,#a5733d)_55%,var(--ea-primary-700,#8d5f2f)_100%)] px-6 py-1.5 font-display text-[18px] font-semibold text-ivory shadow-[0_6px_18px_color-mix(in_srgb,var(--ea-primary-700,#8c5a28)_30%,transparent),inset_0_1px_0_color-mix(in_srgb,var(--ea-background-300,#fff0d2)_55%,transparent)] sm:text-[20px]">
              {f.heading}
            </span>
            <div className="flex justify-center">
              <IconBadge Icon={FamilyIcon} />
            </div>
            {f.parents ? (
              <p className="mt-3 font-display text-[24px] font-semibold leading-tight text-cocoa sm:text-[26px]">{f.parents}</p>
            ) : (
              <Pending className="mt-3 text-[20px]">{t("families.namesSoon")}</Pending>
            )}
            <p className="mt-1 font-display text-[17px] text-cocoa-soft">({f.caption})</p>
            <FloralSpray width={120} className="pointer-events-none absolute -bottom-5 -left-5 h-auto w-[96px] animate-sway sm:w-[120px]" />
            <FloralSpray width={120} flip className="pointer-events-none absolute -bottom-5 -right-5 h-auto w-[96px] animate-sway [animation-delay:-3s] sm:w-[120px]" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── C. Family stories ──────────────────────────────────────────────────── */

export function FamilyStories() {
  const { t, locale } = useT();
  const stories = [
    { title: t("families.groomStoryTitle"), story: localize(fp.groomFamily.story, locale) ?? [], art: <HillsArt /> },
    { title: t("families.brideStoryTitle"), story: localize(fp.brideFamily.story, locale) ?? [], art: <MeadowArt /> },
  ];
  return (
    <section aria-label={t("families.storiesLabel")} className="relative px-4 pt-14 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
        {stories.map(({ title, story, art }, i) => (
          <Reveal key={i} delay={i * 0.12} className={`${card} flex flex-col overflow-hidden`}>
            <div className="flex-1 px-6 pt-7 sm:px-9">
              <h3 className="flex items-center gap-3 font-script text-[30px] leading-tight text-cocoa sm:text-[36px]">
                <IconBadge Icon={BookIcon} />
                {title}
              </h3>
              <div className="mt-4 space-y-3 font-display text-[18px] leading-relaxed text-cocoa">
                {story.length ? (
                  story.map((para) => <p key={para}>{para}</p>)
                ) : (
                  <Pending className="text-[18px]">{t("families.storySoon")}</Pending>
                )}
              </div>
            </div>
            <div className="relative mt-5 h-[110px] sm:h-[130px]" aria-hidden="true">
              {art}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Decorative misty hills for the groom's family card. */
function HillsArt() {
  return (
    <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="fam-hills-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopOpacity="0" style={{ stopColor: "var(--ea-background-300,#fbefe6)" }} />
          <stop offset="1" style={{ stopColor: "var(--ea-background,#f3d9c4)" }} />
        </linearGradient>
      </defs>
      <rect width="400" height="120" fill="url(#fam-hills-sky)" />
      <circle cx="300" cy="62" r="26" opacity=".8" style={{ fill: "var(--ea-background-300,#fff1d8)" }} />
      <path d="M0 80 60 52l50 20 60-34 70 30 60-22 100 28v46H0Z" opacity=".55" style={{ fill: "var(--ea-accent-200,#d8b9ab)" }} />
      <path d="M0 96c50-14 100-12 150-2s110 8 160-4 70-6 90 0v30H0Z" opacity=".55" style={{ fill: "var(--ea-primary-300,#c7b08f)" }} />
      <path d="M0 108c60-8 120-6 200 2s150 2 200-4v14H0Z" fill="#a9b789" opacity=".55" />
      <g transform="translate(70 70)" opacity=".45" style={{ fill: "var(--ea-accent-600,#8b6450)" }}>
        <path d="M0 26 16 12l16 14Z" />
        <rect x="4" y="26" width="24" height="14" />
      </g>
    </svg>
  );
}

/** Decorative blossom meadow for the bride's family card. */
function MeadowArt() {
  const flowers: [number, number, number][] = [
    [6, 52, 34], [16, 38, 26], [27, 58, 30], [38, 44, 22], [50, 60, 32], [61, 40, 24], [72, 56, 30], [83, 42, 26], [93, 58, 34],
  ];
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--ea-background-300,#fbefe6)_0%,transparent),var(--ea-background,#f6dcd2))]">
      <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full">
        <path d="M0 22c60-10 120-8 200 0s140 6 200-2v20H0Z" fill="#b9c79a" opacity=".55" />
      </svg>
      {flowers.map(([left, top, size], i) => (
        <span key={i} className="absolute -translate-x-1/2" style={{ left: `${left}%`, top: `${top}%` }}>
          <Blossom size={size} tone={i % 3 === 0 ? "white" : i % 3 === 1 ? "pink" : "blush"} rotate={i * 40} />
        </span>
      ))}
    </div>
  );
}

/* ── D. About the couple ────────────────────────────────────────────────── */

export function AboutCouple() {
  const { t, locale } = useT();
  const groomPhoto = usePagePhoto("groom-portrait", fp.aboutGroom.photo);
  const bridePhoto = usePagePhoto("bride-portrait", fp.aboutBride.photo);
  const people = [
    { key: "groom", heading: t("families.aboutGroom"), photo: groomPhoto, intro: localize(fp.aboutGroom.intro, locale), location: localize(fp.aboutGroom.location, locale), name: `${wedding.couple.groom.title} ${wedding.couple.groom.name}` },
    { key: "bride", heading: t("families.aboutBride"), photo: bridePhoto, intro: localize(fp.aboutBride.intro, locale), location: localize(fp.aboutBride.location, locale), name: `${wedding.couple.bride.title} ${wedding.couple.bride.name}` },
  ];
  return (
    <section aria-label={t("families.aboutLabel")} className="relative px-4 pt-6 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
        {people.map((p, i) => (
          <Reveal key={p.key} delay={i * 0.12} className={`${card} flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:items-center sm:text-left sm:p-7`}>
            <Portrait photo={p.photo} />
            <div className="min-w-0 flex-1">
              <h3 className="flex items-center justify-center gap-2.5 font-script text-[32px] leading-tight text-cocoa sm:justify-start sm:text-[36px]">
                <UserIcon size={26} className="shrink-0 text-gold-deep" />
                {p.heading}
              </h3>
              <p className="mt-1 font-display text-[22px] font-semibold leading-tight text-cocoa sm:text-[24px]">{p.name}</p>
              <div className="mx-auto my-3 h-px w-full max-w-[260px] bg-gradient-to-r from-gold/0 via-gold/60 to-gold/0 sm:mx-0 sm:from-gold/60 sm:to-gold/0" />
              {p.intro ? (
                <p className="font-display text-[17px] leading-relaxed text-cocoa">{p.intro}</p>
              ) : (
                <Pending className="text-[17px]">{t("families.introSoon")}</Pending>
              )}
              {p.location && (
                <p className="mt-3 flex items-center justify-center gap-2.5 font-display text-[17px] leading-snug text-cocoa sm:justify-start">
                  <HomeIcon size={22} className="shrink-0 text-gold-deep" />
                  <span>{t("families.currentlyStaying", { location: p.location })}</span>
                </p>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Portrait({ photo }: { photo: WeddingPhoto }) {
  return (
    <div className="shrink-0 rounded-full bg-[linear-gradient(160deg,var(--ea-primary-200,#f1dcae),var(--ea-primary,#c9a063)_50%,var(--ea-primary-600,#a97c3c))] p-[3px] shadow-[0_8px_22px_-8px_color-mix(in_srgb,var(--ea-foreground,#785032)_50%,transparent)]">
      <div className="rounded-full bg-ivory p-1">
        <PhotoFrame photo={photo} sizes="140px" className="h-[124px] w-[124px] rounded-full sm:h-[132px] sm:w-[132px]" />
      </div>
    </div>
  );
}

/* ── E. Closing ─────────────────────────────────────────────────────────── */

export function FamiliesClosing() {
  const { t, tList } = useT();
  return (
    <section aria-label={t("common.closingMessageLabel")} className="relative mt-16 overflow-hidden px-4 py-10 sm:px-6">
      <FloralSpray width={240} className="pointer-events-none absolute -left-10 bottom-0 h-auto w-[150px] animate-sway sm:w-[230px]" />
      <FloralSpray width={240} flip className="pointer-events-none absolute -right-10 bottom-0 h-auto w-[150px] animate-sway [animation-delay:-3.5s] sm:w-[230px]" />
      <Reveal className="relative mx-auto max-w-3xl text-center">
        <HeartDivider width={340} className="mx-auto" />
        <div className="mt-4 flex items-center justify-center gap-3 sm:gap-6">
          <Laurel size={84} className="hidden shrink-0 sm:block" />
          <p className="font-script text-[30px] leading-snug text-cocoa sm:text-[40px]">
            {tList("families.closing").map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <Laurel size={84} flip className="hidden shrink-0 sm:block" />
        </div>
        <div className="mx-auto mt-5 h-px w-full max-w-[420px] bg-gradient-to-r from-gold/0 via-gold/70 to-gold/0" />
      </Reveal>
    </section>
  );
}
