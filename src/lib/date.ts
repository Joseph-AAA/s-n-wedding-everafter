/**
 * Time-zone-aware date helpers (no external dependencies).
 *
 * The wedding is defined as a wall-clock time at the venue ("2026-12-26 10:00"
 * in "Asia/Yangon"). To count down correctly for a guest in any country we
 * convert that wall-clock time into an absolute UTC instant.
 */

/** Offset (ms) of `timeZone` from UTC at the given instant. */
function zoneOffsetMs(instant: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(
    dtf.formatToParts(new Date(instant)).map((p) => [p.type, p.value]),
  ) as Record<string, string>;
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/**
 * Convert a wall-clock date + time in an IANA zone into a UTC epoch (ms).
 * Handles DST by re-checking the offset at the resulting instant.
 */
export function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const naive = Date.UTC(y, m - 1, d, hh, mm, 0);
  let utc = naive - zoneOffsetMs(naive, timeZone);
  const corrected = naive - zoneOffsetMs(utc, timeZone);
  if (corrected !== utc) utc = corrected;
  return utc;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

export function countdownTo(targetUtc: number, now: number = Date.now()): CountdownParts {
  const diff = Math.max(0, targetUtc - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    isComplete: diff === 0,
  };
}

export interface DisplayDate {
  weekday: string; // "Saturday"
  weekdayShort: string; // "SAT"
  day: string; // "26"
  month: string; // "December"
  monthShort: string; // "DEC"
  year: string; // "2026"
  long: string; // "26 December 2026"
}

/** Format a calendar date (YYYY-MM-DD). Pure calendar maths — independent of the viewer's zone. */
export function displayDate(date: string): DisplayDate {
  const [y, m, d] = date.split("-").map(Number);
  const noonUtc = new Date(Date.UTC(y, m - 1, d, 12));
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(noonUtc);
  const month = fmt({ month: "long" });
  return {
    weekday: fmt({ weekday: "long" }),
    weekdayShort: fmt({ weekday: "short" }).toUpperCase(),
    day: String(d),
    month,
    monthShort: fmt({ month: "short" }).toUpperCase(),
    year: String(y),
    long: `${d} ${month} ${y}`,
  };
}

/** "10:00" → "10:00 AM" */
export function displayTime(time: string): string {
  const [hh, mm] = time.split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${suffix}`;
}

/** A configured "HH:mm" time for display, or a gentle placeholder while it is unconfirmed (empty). */
export function timeOrPending(time: string, pending = "Time to be confirmed"): string {
  return time ? displayTime(time) : pending;
}
