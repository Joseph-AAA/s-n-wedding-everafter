"use client";

import type { ReactNode } from "react";
import { googleMapsUrl, wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { formatDate, formatTime } from "@/i18n/format";
import { Reveal } from "@/components/shared/Reveal";
import { BlossomG, FloralSpray, LeafG } from "@/components/shared/Blossoms";
import { HeartDivider } from "@/components/shared/Ornaments";
import { CalendarIcon, CheckIcon, ClockIcon, ExternalIcon, HeartIcon, InfoIcon, PhoneIcon, PinIcon } from "@/components/shared/Icons";

type IconType = React.ComponentType<{ size?: number; className?: string }>;

function InfoCard({ Icon, title, titleId, children, delay = 0 }: { Icon: IconType; title: string; titleId: string; children: ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay}>
      <section
        aria-labelledby={titleId}
        className="relative rounded-[24px] border border-line/40 bg-gradient-to-b from-white/85 to-[var(--ea-card,#fffaf3)]/85 p-5 shadow-[0_18px_40px_-20px_color-mix(in_srgb,var(--ea-foreground,#785032)_38%,transparent)] backdrop-blur-sm sm:p-6"
      >
        <div className="pointer-events-none absolute inset-[6px] rounded-[19px] border border-line/20" />
        <h2 id={titleId} className="relative flex items-center justify-center gap-3 font-display text-[25px] font-medium italic text-cocoa">
          <Icon size={30} className="shrink-0 text-gold-deep" />
          {title}
        </h2>
        <HeartDivider width={200} className="relative mx-auto mt-1" />
        <div className="relative mt-3">{children}</div>
      </section>
    </Reveal>
  );
}

function DetailRow({ Icon, label, children }: { Icon: IconType; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-4 border-t border-line/25 py-3 first:border-t-0 first:pt-0">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line/40 bg-white/70 text-gold-deep">
        <Icon size={24} />
      </span>
      <div className="min-w-0 font-display leading-snug">
        <dt className="sr-only">{label}</dt>
        {children}
      </div>
    </div>
  );
}

/** Confirmed date and venue; the time shows "to be confirmed" until it is set in `wedding.event`. */
export function WeddingDetailsCard() {
  const { t, locale } = useT();
  const date = formatDate(wedding.event.date, locale);
  const { name, addressLines } = wedding.venue;
  const [floor, ...address] = addressLines;
  return (
    <InfoCard Icon={HeartIcon} title={t("rsvp.info.detailsTitle")} titleId="rsvp-details-title">
      <dl>
        <DetailRow Icon={CalendarIcon} label={t("rsvp.info.date")}>
          <dd className="text-[19px] font-semibold text-cocoa">{date.long}</dd>
          <dd className="text-[16.5px] text-cocoa-soft">{locale === "zh" ? date.weekday : `(${date.weekday})`}</dd>
        </DetailRow>
        <DetailRow Icon={ClockIcon} label={t("rsvp.info.ceremonyTime")}>
          <dd className={`text-[19px] text-cocoa ${wedding.event.ceremonyTime ? "font-semibold" : "italic"}`}>
            {wedding.event.ceremonyTime ? formatTime(wedding.event.ceremonyTime, locale) : t("details.timeToBeConfirmed")}
          </dd>
          <dd className="text-[16.5px] text-cocoa-soft">{t("details.ceremonyLabel")}</dd>
        </DetailRow>
        <DetailRow Icon={PinIcon} label={t("rsvp.info.venue")}>
          <dd className="text-[19px] font-semibold text-cocoa">
            {name}, {floor}
          </dd>
          <dd>
            <address className="text-[16.5px] not-italic text-cocoa-soft">{address.join(", ")}.</address>
          </dd>
          <dd className="mt-2">
            <a
              href={googleMapsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line/60 bg-white/70 px-3.5 py-1 text-[15.5px] font-semibold text-cocoa transition hover:bg-white hover:text-gold-deep"
            >
              {t("rsvp.info.openMaps")} <ExternalIcon size={15} />
              <span className="sr-only">{t("common.opensInNewTab")}</span>
            </a>
          </dd>
        </DetailRow>
      </dl>
    </InfoCard>
  );
}

/** Shown only once a confirmed deadline is set in `wedding.rsvp.deadline`. */
export function DeadlineCard() {
  const { t, locale } = useT();
  if (!wedding.rsvp.deadline) return null;
  const d = formatDate(wedding.rsvp.deadline, locale);
  return (
    <InfoCard Icon={CalendarIcon} title={t("rsvp.info.deadlineTitle")} titleId="rsvp-deadline-title" delay={0.05}>
      <p className="text-center font-display text-[22px] font-semibold text-cocoa">
        {d.long} <span className="text-[17px] font-normal text-cocoa-soft">{locale === "zh" ? d.weekday : `(${d.weekday})`}</span>
      </p>
      <p className="mt-1 text-center font-display text-[16.5px] leading-snug text-cocoa-soft">
        {t("rsvp.info.deadlineText")}
      </p>
    </InfoCard>
  );
}

/** "Have Questions?" — tel: links from `wedding.rsvp.contacts`, or a gentle placeholder while none are confirmed. */
export function ContactCard() {
  const { t } = useT();
  const { contacts } = wedding.rsvp;
  return (
    <InfoCard Icon={PhoneIcon} title={t("rsvp.info.contactHeading")} titleId="rsvp-contact-title" delay={0.1}>
      <p className="text-center font-display text-[16.5px] leading-snug text-cocoa-soft">{t("rsvp.info.contactMessage")}</p>
      {contacts.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {contacts.map((c) => (
            <li key={c.phone}>
              <a
                href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-3 rounded-xl border border-line/40 bg-white/65 px-4 py-2.5 font-display transition hover:bg-white"
              >
                <PhoneIcon size={22} className="shrink-0 text-gold-deep" />
                <span className="min-w-0">
                  {c.label && <span className="block text-[15.5px] text-cocoa-soft">{c.label}</span>}
                  <span className="block text-[18px] font-semibold text-cocoa lining-nums">{c.phone}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-line/50 bg-white/45 px-4 py-2.5 font-display text-[16.5px] italic text-cocoa-soft">
          <PhoneIcon size={20} className="shrink-0 not-italic text-gold-deep" />
          {t("rsvp.info.contactSoon")}
        </p>
      )}
    </InfoCard>
  );
}

export function NotesCard() {
  const { t, tList } = useT();
  return (
    <InfoCard Icon={InfoIcon} title={t("rsvp.info.notesTitle")} titleId="rsvp-notes-title" delay={0.15}>
      <ul className="space-y-2">
        {tList("rsvp.info.notes").map((n) => (
          <li key={n} className="flex items-start gap-2.5 font-display text-[16.5px] leading-snug text-cocoa">
            <CheckIcon size={20} className="mt-0.5 shrink-0 text-gold-deep" />
            {n}
          </li>
        ))}
      </ul>
    </InfoCard>
  );
}

/** Gold rings among blossoms — the decorative accent between the cards in the reference. */
export function RingsOrnament() {
  return (
    <div className="relative mx-auto h-[120px] w-full max-w-[300px]" aria-hidden="true">
      <svg viewBox="0 0 300 120" className="h-full w-full">
        <BlossomG x={58} y={62} size={46} tone="pink" rotate={10} />
        <BlossomG x={28} y={86} size={30} tone="white" rotate={40} />
        <BlossomG x={244} y={58} size={44} tone="pink" rotate={-20} />
        <BlossomG x={276} y={84} size={28} tone="white" />
        <LeafG x={92} y={92} size={24} rotate={200} />
        <LeafG x={210} y={92} size={24} rotate={-20} />
        <ellipse cx="150" cy="104" rx="70" ry="7" opacity=".25" style={{ fill: "var(--ea-foreground,#6e4a3a)" }} />
        <ellipse cx="132" cy="66" rx="32" ry="30" fill="none" stroke="url(#gold-metal)" strokeWidth="8" />
        <ellipse cx="170" cy="72" rx="30" ry="27" fill="none" stroke="url(#gold-metal-h)" strokeWidth="7" />
        <path d="M110 46c7-9 16-12 26-10" stroke="#fff" strokeOpacity=".7" strokeWidth="2" fill="none" />
      </svg>
    </div>
  );
}

/** "Thank You!" sign-off under the form. */
export function RsvpClosing() {
  const { t } = useT();
  return (
    <section aria-label={t("common.closingMessageLabel")} className="relative mt-14 overflow-hidden px-4 py-10 sm:px-6">
      <FloralSpray width={240} className="pointer-events-none absolute -left-12 bottom-0 h-auto w-[120px] animate-sway sm:w-[220px]" />
      <FloralSpray width={240} flip className="pointer-events-none absolute -right-12 bottom-0 h-auto w-[120px] animate-sway [animation-delay:-3.5s] sm:w-[220px]" />
      <Reveal className="relative mx-auto max-w-2xl text-center">
        <HeartDivider width={320} className="mx-auto" />
        <p className="mt-2 font-script text-[52px] leading-tight text-cocoa-gradient sm:text-[68px]">{t("rsvp.closingTitle")}</p>
        <p className="flex items-center justify-center gap-2 font-display text-[19px] text-cocoa sm:text-[21px]">
          {t("rsvp.closingMessage")} <HeartIcon size={20} className="text-gold-deep" />
        </p>
      </Reveal>
    </section>
  );
}

/** The right-hand column: details, deadline, contact, rings and notes. */
export function RsvpInfoColumn() {
  const { t } = useT();
  return (
    <aside aria-label={t("rsvp.info.label")} className="space-y-6">
      <WeddingDetailsCard />
      <DeadlineCard />
      <ContactCard />
      <RingsOrnament />
      <NotesCard />
    </aside>
  );
}
