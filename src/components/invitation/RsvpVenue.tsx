"use client";

import { googleMapsEmbedUrl, googleMapsUrl, wedding } from "@/data/wedding";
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
  const { name, addressLines } = wedding.venue;
  const { t, locale } = useT();
  return (
    <section id="venue" aria-labelledby="venue-heading" className="grid scroll-mt-24 gap-5 border-t border-line/30 p-7 sm:p-9 lg:border-t-0">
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
      <div className="relative h-[240px] w-full overflow-hidden rounded-2xl border-[3px] border-white shadow-[0_8px_20px_-6px_color-mix(in_srgb,var(--ea-foreground,#785032)_35%,transparent)] sm:h-[260px]">
        <iframe
          src={googleMapsEmbedUrl(locale)}
          title={t("previews.mapTitle", { name })}
          loading="lazy"
          className="h-full w-full border-0"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  );
}
