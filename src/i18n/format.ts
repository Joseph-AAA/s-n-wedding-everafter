import { languageCatalog, type LocaleCode } from "./config";

/**
 * Locale-aware date and time formatting (Intl — no dependencies). Dates are
 * calendar dates at the venue, so they are formatted in UTC from noon: the
 * same day for every guest, whatever their time zone.
 */

export interface LocalDate {
  weekday: string;
  weekdayShort: string;
  day: string;
  monthShort: string;
  year: string;
  /** e.g. "16 January 2027" / "2027年1月16日" / "16 Januari 2027" */
  long: string;
  /** e.g. "16 January 2027 (Saturday)" */
  longWithWeekday: string;
}

/*
 * Burmese, built in. Desktop Chrome and Edge ship without Burmese date data, so
 * Intl falls back to English there ("Sat 16 Jan"); phones have it. These tables
 * give every browser the same output as the standard (CLDR) Burmese format.
 */
const MY_DIGITS = "၀၁၂၃၄၅၆၇၈၉";
const myNum = (n: number | string) => String(n).replace(/\d/g, (d) => MY_DIGITS[Number(d)]);
const MY_WEEKDAYS = ["တနင်္ဂနွေ", "တနင်္လာ", "အင်္ဂါ", "ဗုဒ္ဓဟူး", "ကြာသပတေး", "သောကြာ", "စနေ"];
const MY_MONTHS = ["ဇန်နဝါရီ", "ဖေဖော်ဝါရီ", "မတ်", "ဧပြီ", "မေ", "ဇွန်", "ဇူလိုင်", "ဩဂုတ်", "စက်တင်ဘာ", "အောက်တိုဘာ", "နိုဝင်ဘာ", "ဒီဇင်ဘာ"];
const MY_MONTHS_SHORT = ["ဇန်", "ဖေ", "မတ်", "ဧ", "မေ", "ဇွန်", "ဇူ", "ဩ", "စက်", "အောက်", "နို", "ဒီ"];

function formatDateMy(y: number, m: number, d: number): LocalDate {
  const weekday = MY_WEEKDAYS[new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay()];
  const long = `${myNum(y)} ${MY_MONTHS[m - 1]} ${myNum(d)}`;
  return {
    weekday,
    weekdayShort: weekday,
    day: myNum(d),
    monthShort: MY_MONTHS_SHORT[m - 1],
    year: myNum(y),
    long,
    longWithWeekday: `${long} (${weekday})`,
  };
}

/** en uses en-GB so the day comes first, as the invitation was designed. */
const intlTag = (locale: LocaleCode) => (locale === "en" ? "en-GB" : languageCatalog[locale].htmlLang);

export function formatDate(date: string, locale: LocaleCode): LocalDate {
  const [y, m, d] = date.split("-").map(Number);
  if (locale === "my") return formatDateMy(y, m, d);
  const noonUtc = new Date(Date.UTC(y, m - 1, d, 12));
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intlTag(locale), { timeZone: "UTC", ...o }).format(noonUtc);
  const weekday = fmt({ weekday: "long" });
  const long = fmt({ day: "numeric", month: "long", year: "numeric" });
  const latin = locale === "en" || locale === "ms";
  return {
    weekday,
    weekdayShort: latin ? fmt({ weekday: "short" }).toUpperCase() : fmt({ weekday: "short" }),
    day: fmt({ day: "numeric" }),
    monthShort: latin ? fmt({ month: "short" }).toUpperCase() : fmt({ month: "short" }),
    year: fmt({ year: "numeric" }),
    long,
    longWithWeekday: locale === "zh" ? `${long} ${weekday}` : `${long} (${weekday})`,
  };
}

/** "10:00" → "10:00 AM" / "上午10:00" / "10:00 PG" … */
export function formatTime(time: string, locale: LocaleCode): string {
  const [hh, mm] = time.split(":").map(Number);
  // Burmese: "ညနေ ၃:၀၀" (morning နံနက် / afternoon and evening ညနေ), built in for the same reason as dates.
  if (locale === "my") return `${hh < 12 ? "နံနက်" : "ညနေ"} ${myNum(hh % 12 || 12)}:${myNum(String(mm).padStart(2, "0"))}`;
  // English: "3:00 PM" (en-GB would give "3:00 pm"; dates keep en-GB's day-month order).
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : intlTag(locale), { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, 0, 1, hh, mm)),
  );
}
