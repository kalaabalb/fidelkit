/**
 * Ethiopian calendar (Amete Mihret) <-> Gregorian conversion.
 *
 * Both calendars are converted through the Julian Day Number (JDN) of a civil day.
 * Ethiopian rules used here:
 *   - 12 months of 30 days, then Pagume with 5 days (6 in a leap year);
 *   - a year is a leap year when year % 4 === 3;
 *   - 1 Meskerem 1 E.C. has JDN 1724221 (the offset constant below is that minus 365).
 * The conversion is validated in the test suite against known New Year dates
 * and by round-tripping every day from 1900 to 2100.
 */

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export type Lang = "am" | "en";

const JDN_OFFSET = 1723856;

export const ETHIOPIAN_MONTHS_AM = [
  "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት",
  "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን",
] as const;

export const ETHIOPIAN_MONTHS_EN = [
  "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit",
  "Miazia", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume",
] as const;

/** Index 0 is Sunday, matching JavaScript's Date#getDay. */
export const WEEKDAYS_AM = ["እሑድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"] as const;
export const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

function mod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

function assertInt(name: string, v: number): void {
  if (!Number.isInteger(v)) throw new RangeError(`${name} must be an integer. Got ${v}.`);
}

/** Ethiopian leap year: the year after it starts one Gregorian day later. */
export function isEthiopianLeapYear(year: number): boolean {
  assertInt("year", year);
  return mod(year, 4) === 3;
}

export function isGregorianLeapYear(year: number): boolean {
  assertInt("year", year);
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInEthiopianMonth(year: number, month: number): number {
  assertInt("year", year);
  assertInt("month", month);
  if (month < 1 || month > 13) throw new RangeError(`Ethiopian month must be 1..13. Got ${month}.`);
  if (month < 13) return 30;
  return isEthiopianLeapYear(year) ? 6 : 5;
}

export function daysInGregorianMonth(year: number, month: number): number {
  assertInt("year", year);
  assertInt("month", month);
  if (month < 1 || month > 12) throw new RangeError(`Gregorian month must be 1..12. Got ${month}.`);
  return [31, isGregorianLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

function checkEthiopian({ year, month, day }: DateParts): void {
  assertInt("day", day);
  if (day < 1 || day > daysInEthiopianMonth(year, month)) {
    throw new RangeError(`Invalid Ethiopian date ${year}-${month}-${day}.`);
  }
}

function checkGregorian({ year, month, day }: DateParts): void {
  assertInt("day", day);
  if (day < 1 || day > daysInGregorianMonth(year, month)) {
    throw new RangeError(`Invalid Gregorian date ${year}-${month}-${day}.`);
  }
}

// --- Julian Day Number conversions -----------------------------------------

function gregorianToJdn({ year, month, day }: DateParts): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) -
    Math.floor(y / 100) + Math.floor(y / 400) - 32045
  );
}

function jdnToGregorian(jdn: number): DateParts {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: 100 * b + d - 4800 + Math.floor(m / 10),
  };
}

function ethiopianToJdn({ year, month, day }: DateParts): number {
  return JDN_OFFSET + 365 + 365 * (year - 1) + Math.floor(year / 4) + 30 * month + day - 31;
}

function jdnToEthiopian(jdn: number): DateParts {
  const r = mod(jdn - JDN_OFFSET, 1461);
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  return {
    year: 4 * Math.floor((jdn - JDN_OFFSET) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460),
    month: Math.floor(n / 30) + 1,
    day: (n % 30) + 1,
  };
}

// --- Public API --------------------------------------------------------------

/** Convert a Gregorian date to the Ethiopian calendar. Throws RangeError if invalid. */
export function gregorianToEthiopian(year: number, month: number, day: number): DateParts {
  const g = { year, month, day };
  checkGregorian(g);
  return jdnToEthiopian(gregorianToJdn(g));
}

/** Convert an Ethiopian date to the Gregorian calendar. Throws RangeError if invalid. */
export function ethiopianToGregorian(year: number, month: number, day: number): DateParts {
  const e = { year, month, day };
  checkEthiopian(e);
  return jdnToGregorian(ethiopianToJdn(e));
}

/** Weekday of an Ethiopian date, 0 = Sunday ... 6 = Saturday. */
export function ethiopianWeekday(year: number, month: number, day: number): number {
  const e = { year, month, day };
  checkEthiopian(e);
  return mod(ethiopianToJdn(e) + 1, 7);
}

export function ethiopianMonthName(month: number, lang: Lang = "am"): string {
  assertInt("month", month);
  if (month < 1 || month > 13) throw new RangeError(`Ethiopian month must be 1..13. Got ${month}.`);
  return (lang === "am" ? ETHIOPIAN_MONTHS_AM : ETHIOPIAN_MONTHS_EN)[month - 1];
}

export interface FormatOptions {
  lang?: Lang;
  /** Include the weekday name. Default false. */
  weekday?: boolean;
  /** Append the era label (ዓ.ም in Amharic, "E.C." in English). Default false. */
  era?: boolean;
}

/**
 * Format an Ethiopian date, for example "ማክሰኞ፣ መስከረም 1 2016 ዓ.ም".
 * The layout is a formatting convenience of this library, not a standard.
 */
export function formatEthiopian(
  year: number,
  month: number,
  day: number,
  { lang = "am", weekday = false, era = false }: FormatOptions = {},
): string {
  const wd = weekday ? ethiopianWeekday(year, month, day) : -1;
  const sep = lang === "am" ? "፣" : ",";
  const head = weekday ? `${(lang === "am" ? WEEKDAYS_AM : WEEKDAYS_EN)[wd]}${sep} ` : "";
  const tail = era ? (lang === "am" ? " ዓ.ም" : " E.C.") : "";
  return `${head}${ethiopianMonthName(month, lang)} ${day} ${year}${tail}`;
}

/** Today's date in the Ethiopian calendar, from the system clock (UTC date). */
export function todayEthiopian(now: Date = new Date()): DateParts {
  return gregorianToEthiopian(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate());
}
