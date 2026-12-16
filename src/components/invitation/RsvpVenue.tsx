"use client";

import { googleMapsUrl, wedding } from "@/data/wedding";
import { useT } from "@/i18n/useLanguage";
import { GoldButton } from "@/components/shared/GoldButton";
import { ArrowRightIcon, EnvelopeIcon, ExternalIcon, PinIcon } from "@/components/shared/Icons";
import { Reveal } from "@/components/shared/Reveal";
import { BlossomBranch } from "@/components/shared/Blossoms";

/** F + G. RSVP call-to-action and venue location, side by side from lg (stacked below, so the address never gets squeezed). */
export function RsvpVenue() {
  return (
    <div className="relative mx-auto mt-14 max-w-6xl px-4">
      <BlossomBranch width={220} flip className="pointer-events-none absolute -left-24 -bottom-6 hidden h-auto w-[220px] rotate-[200deg] lg:block" />
      <BlossomBranch width={220} className="pointer-events-none absolute -right-24 -bottom-6 hidden h-auto w-[220px] -rotate-[200deg] lg:block" />
      <Reveal className="relative grid overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/80 to-[var(--ea-background-200,#fdf2ec)]/80 shadow-[0_18px_40px_-16px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] backdrop-blur-sm lg:grid-cols-2">
        <Rsvp />
        <Venue />
      </Reveal>
    </div>
  );
}

function Rsvp() {
  const { t } = useT();
  return (
    <section id="rsvp" aria-labelledby="rsvp-heading" className="scroll-mt-24 p-7 sm:p-9 lg:border-r lg:border-line/30">
      <div className="flex items-center gap-3">
        <EnvelopeIcon size={34} className="text-cocoa" />
        <h2 id="rsvp-heading" className="font-display text-[32px] font-medium text-cocoa">
          {t("previews.rsvpHeading")}
        </h2>
      </div>
      <p className="mt-3 max-w-xs font-display text-[17px] leading-snug text-cocoa">{t("previews.rsvpMessage")}</p>
      <div className="mt-6">
        <GoldButton href={wedding.routes.rsvp}>
          {t("previews.rsvpButton")} <ArrowRightIcon size={18} />
        </GoldButton>
      </div>
    </section>
  );
}

function Venue() {
  const { name, addressLines, mapEmbedUrl } = wedding.venue;
  const { t } = useT();
  return (
    <section id="venue" aria-labelledby="venue-heading" className="grid scroll-mt-24 items-center gap-5 border-t border-line/30 p-7 sm:grid-cols-[1fr_auto] sm:p-9 lg:border-t-0">
      <div>
        <div className="flex items-center gap-3">
          <PinIcon size={30} className="text-cocoa" />
          <h2 id="venue-heading" className="font-display text-[30px] font-medium text-cocoa">
            {t("previews.venueHeading")}
          </h2>
        </div>
        <address className="mt-3 font-display text-[17px] not-italic leading-snug text-cocoa">
          <span className="block font-semibold">{name}</span>
          {addressLines.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </address>
        <div className="mt-5">
          <GoldButton href={googleMapsUrl()} external variant="outline" size="sm" ariaLabel={t("previews.mapsButtonLabel", { name })}>
            {t("previews.mapsButton")} <ExternalIcon size={16} />
          </GoldButton>
        </div>
      </div>
      <a
        href={googleMapsUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("previews.openMap")}
        className="relative block h-[150px] w-full overflow-hidden rounded-2xl border-[3px] border-white shadow-[0_8px_20px_-6px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] transition-transform hover:-translate-y-0.5 sm:w-[170px]"
      >
        {mapEmbedUrl ? (
          <iframe src={mapEmbedUrl} title={t("previews.mapTitle", { name })} loading="lazy" className="pointer-events-none h-full w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
        ) : (
          <MapIllustration />
        )}
      </a>
    </section>
  );
}

/** Stylised map thumbnail used until a real embed URL is configured. */
function MapIllustration() {
  return (
    <svg viewBox="0 0 170 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="170" height="150" fill="#f1ede8" />
      <path d="M0 40h170M0 98h170M46 0v150M118 0v150" stroke="#fff" strokeWidth="9" />
      <path d="M0 40h170M0 98h170M46 0v150M118 0v150" strokeWidth="1" style={{ stroke: "var(--ea-card-600,#e2dcd4)" }} />
      <path d="M0 132 170 18" strokeWidth="8" style={{ stroke: "var(--ea-primary-200,#f6dc8a)" }} />
      <path d="M0 132 170 18" stroke="#e9c768" strokeWidth="1" />
      <path d="M60 0c10 30 0 60 20 80s50 30 60 70" stroke="#fff" strokeWidth="5" fill="none" />
      <rect x="8" y="52" width="30" height="36" rx="3" fill="#e6efe0" />
      <rect x="128" y="108" width="34" height="34" rx="3" fill="#e6efe0" />
      <rect x="56" y="108" width="52" height="30" rx="3" fill="#e9e3dc" />
      <rect x="126" y="50" width="38" height="40" rx="3" fill="#e9e3dc" />
      <g transform="translate(85 72)">
        <ellipse cx="0" cy="18" rx="7" ry="2.5" fill="#000" opacity=".18" />
        <path d="M0 18C-9 6-12 0-12-6a12 12 0 0 1 24 0c0 6-3 12-12 24Z" fill="#e0453c" />
        <circle cx="0" cy="-6" r="4.5" fill="#fff" />
      </g>
    </svg>
  );
}
