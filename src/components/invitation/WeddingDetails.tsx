"use client";

import { wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { formatDate, formatTime } from "@/i18n/format";
import { CalendarIcon, ClockIcon, GlassesIcon, PinIcon } from "@/components/shared/Icons";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "./SectionHeading";

/** Thin divider between columns, drawn on the left of an item, with a soft shadow. Hidden until a breakpoint shows it. */
const DIVIDER =
  "before:absolute before:inset-y-1 before:left-0 before:hidden before:w-px before:bg-[color-mix(in_srgb,var(--ea-foreground,#785032)_22%,transparent)] before:shadow-[1px_0_4px_color-mix(in_srgb,var(--ea-foreground,#785032)_28%,transparent)]";

/** C. Date, ceremony, reception and venue at a glance. */
export function WeddingDetails() {
  const { t, locale } = useT();
  const date = formatDate(wedding.event.date, locale);
  const time = (hhmm: string) => (hhmm ? formatTime(hhmm, locale) : t("details.timeToBeConfirmed"));
  const items = [
    { Icon: CalendarIcon, title: locale === "en" || locale === "ms" ? `${date.weekday},` : date.weekday, sub: date.long, label: t("details.date") },
    { Icon: ClockIcon, title: time(wedding.event.ceremonyTime), sub: t("details.ceremonyLabel"), label: t("details.ceremony") },
    ...(wedding.show.reception
      ? [{ Icon: GlassesIcon, title: time(wedding.event.receptionTime), sub: t("details.receptionLabel"), label: t("details.reception") }]
      : []),
    { Icon: PinIcon, title: wedding.venue.name, sub: wedding.venue.addressLines.join(", "), label: t("details.venue") },
  ];
  // Odd count: the last item spans both columns on the two-column (sm) layout.
  const oddLast = (i: number) => items.length % 2 === 1 && i === items.length - 1;

  return (
    <section id="details" aria-labelledby="details-heading" className="relative scroll-mt-24 px-4 pt-14">
      <SectionHeading id="details-heading">{t("details.heading")}</SectionHeading>
      <dl className={`glass-cream mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-y-6 rounded-[28px] border border-line/30 px-2 py-7 shadow-[0_18px_50px_-18px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent),0_2px_6px_color-mix(in_srgb,var(--ea-foreground,#785032)_8%,transparent)] sm:grid-cols-2 sm:px-4 sm:py-8 ${items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {items.map(({ Icon, title, sub, label }, i) => (
          <Reveal
            key={label}
            delay={i * 0.08}
            className={`relative flex items-center gap-4 px-5 lg:justify-center ${i > 0 ? `${DIVIDER} lg:before:block` : ""} ${i % 2 === 1 ? "sm:before:block" : ""} ${oddLast(i) ? "sm:col-span-2 sm:justify-center lg:col-span-1" : ""}`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line/40 bg-white/80 text-gold-deep shadow-[0_4px_14px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_22%,transparent)]">
              <Icon size={26} />
            </span>
            <div className="min-w-0">
              <dt className="sr-only">{label}</dt>
              <dd className="font-display text-[18px] font-semibold leading-tight text-cocoa">{title}</dd>
              <dd className="font-display text-[16px] leading-snug text-cocoa-soft">{sub}</dd>
            </div>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
