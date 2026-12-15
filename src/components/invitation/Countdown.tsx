"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { wedding } from "@/data/wedding";
import { countdownTo, zonedTimeToUtc, type CountdownParts } from "@/lib/date";
import { Laurel } from "@/components/shared/Ornaments";
import { Reveal } from "@/components/shared/Reveal";
import { useT } from "@/i18n/useLanguage";

/** B. Live countdown to the ceremony, computed in the venue's time zone. */
export function Countdown() {
  const target = useMemo(
    // Until the ceremony time is confirmed, count down to the start of the wedding day.
    () => zonedTimeToUtc(wedding.event.date, wedding.event.ceremonyTime || "00:00", wedding.event.timeZone),
    [],
  );
  const { t } = useT();
  // Rendered client-side only so server and client markup always match.
  const [parts, setParts] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const tick = () => setParts(countdownTo(target));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const units: { key: keyof Omit<CountdownParts, "isComplete">; label: string }[] = [
    { key: "days", label: t("countdown.days") },
    { key: "hours", label: t("countdown.hours") },
    { key: "minutes", label: t("countdown.minutes") },
    { key: "seconds", label: t("countdown.seconds") },
  ];

  return (
    <section aria-labelledby="countdown-heading" className="relative px-4 pt-4">
      <Reveal className="text-center">
        <h2 id="countdown-heading" className="font-display text-[13px] uppercase tracking-invite text-cocoa sm:text-[15px]">
          {parts?.isComplete ? t("countdown.complete") : t("countdown.heading")}
        </h2>
      </Reveal>
      <Reveal delay={0.1} className="mx-auto mt-4 flex max-w-3xl items-center justify-center gap-2 sm:gap-6">
        <Laurel size={60} className="hidden shrink-0 -rotate-[70deg] sm:block" />
        <div className="grid grid-cols-4 gap-2.5 sm:gap-5" role="timer" aria-live="off">
          {units.map(({ key, label }) => (
            <div
              key={key}
              className="relative flex h-[78px] w-[70px] flex-col items-center justify-center rounded-xl border border-line/50 bg-gradient-to-b from-white/90 to-[var(--ea-background-300,#fbefe6)]/90 shadow-[0_6px_18px_color-mix(in_srgb,var(--ea-primary-700,#96643c)_15%,transparent),inset_0_1px_0_#fff] sm:h-[88px] sm:w-[100px]"
            >
              <Digit value={parts ? String(parts[key]).padStart(2, "0") : "--"} />
              <span className="font-display text-[13px] text-cocoa-soft sm:text-[15px]">{label}</span>
            </div>
          ))}
        </div>
        <Laurel size={60} flip className="hidden shrink-0 rotate-[70deg] sm:block" />
      </Reveal>
      {parts && (
        <p className="sr-only">
          {t("countdown.summary", { days: parts.days, hours: parts.hours, minutes: parts.minutes })}
        </p>
      )}
    </section>
  );
}

function Digit({ value }: { value: string }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative block h-[36px] overflow-hidden font-display text-[32px] font-medium leading-[36px] text-cocoa sm:h-[42px] sm:text-[38px] sm:leading-[42px]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="block tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
