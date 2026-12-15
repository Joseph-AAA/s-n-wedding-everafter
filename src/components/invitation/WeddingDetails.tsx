import { wedding } from "@/data/wedding";
import { displayDate, timeOrPending } from "@/lib/date";
import { CalendarIcon, ClockIcon, GlassesIcon, PinIcon } from "@/components/shared/Icons";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "./SectionHeading";

/** C. Date, ceremony, reception and venue at a glance. */
export function WeddingDetails() {
  const date = displayDate(wedding.event.date);
  const items = [
    { Icon: CalendarIcon, title: `${date.weekday},`, sub: date.long, label: "Date" },
    { Icon: ClockIcon, title: timeOrPending(wedding.event.ceremonyTime), sub: wedding.event.ceremonyLabel, label: "Ceremony" },
    { Icon: GlassesIcon, title: timeOrPending(wedding.event.receptionTime), sub: wedding.event.receptionLabel, label: "Reception" },
    { Icon: PinIcon, title: wedding.venue.name, sub: wedding.venue.addressLines.join(", "), label: "Venue" },
  ];

  return (
    <section id="details" aria-labelledby="details-heading" className="relative scroll-mt-24 px-4 pt-14">
      <SectionHeading id="details-heading">Wedding Details</SectionHeading>
      <dl className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, title, sub, label }, i) => (
          <Reveal
            key={label}
            delay={i * 0.08}
            className={`flex items-center gap-4 px-5 lg:justify-center ${i > 0 ? "lg:border-l lg:border-line/40" : ""} ${i % 2 === 1 ? "sm:border-l sm:border-line/40 lg:border-l" : ""}`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line/40 bg-white/60 text-gold-deep shadow-[0_3px_10px_color-mix(in_srgb,var(--ea-primary-600,#a97c3c)_12%,transparent)]">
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
