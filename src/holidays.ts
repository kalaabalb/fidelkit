import { ethiopianToGregorian, type DateParts } from "./calendar.js";

/** One holiday on a given Gregorian year. */
export interface Holiday {
  id: string;
  nameAm: string;
  nameEn: string;
  /** Gregorian date. */
  date: DateParts;
}

const RANGE_ERR = "Holidays are supported for Gregorian years 1900 to 2099";

/**
 * Orthodox Easter (Fasika) as a Gregorian date, by the Meeus Julian algorithm.
 * The Julian-to-Gregorian offset is 13 days for 1900 to 2099.
 */
function orthodoxEaster(year: number): DateParts {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return addDays({ year, month, day }, 13);
}

function addDays({ year, month, day }: DateParts, days: number): DateParts {
  const t = new Date(Date.UTC(year, month - 1, day + days));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}

/**
 * Ethiopian public holidays that can be computed from rules, for one Gregorian year,
 * sorted by date.
 *
 * Included: Enkutatash, Meskel, Genna, Timkat, Adwa Victory Day, Patriots' Victory Day,
 * Downfall of the Derg, Labour Day, Good Friday (Siklet) and Easter (Fasika).
 * Not included: Eid al-Fitr, Eid al-Adha and Mawlid, which depend on moon sighting and
 * are announced each year. Dates follow the usual observed dates, not an official
 * government gazette; check the gazette for anything that matters legally.
 *
 * Rule notes: Genna (7 Jan), Timkat (19 Jan) and Meskel (27 Sep) are kept on those
 * Gregorian dates, since their Ethiopian-calendar day shifts around Ethiopian leap years.
 */
export function ethiopianHolidays(gregorianYear: number): Holiday[] {
  const y = gregorianYear;
  if (!Number.isInteger(y) || y < 1900 || y > 2099) throw new RangeError(RANGE_ERR);
  const easter = orthodoxEaster(y);
  const list: Holiday[] = [
    { id: "genna", nameAm: "ገና", nameEn: "Ethiopian Christmas (Genna)", date: { year: y, month: 1, day: 7 } },
    { id: "timkat", nameAm: "ጥምቀት", nameEn: "Epiphany (Timkat)", date: { year: y, month: 1, day: 19 } },
    {
      id: "adwa",
      nameAm: "የዓድዋ ድል በዓል",
      nameEn: "Victory of Adwa",
      date: ethiopianToGregorian(y - 8, 6, 23),
    },
    { id: "siklet", nameAm: "ስቅለት", nameEn: "Good Friday (Siklet)", date: addDays(easter, -2) },
    { id: "labour", nameAm: "የሠራተኞች ቀን", nameEn: "Labour Day", date: { year: y, month: 5, day: 1 } },
    { id: "fasika", nameAm: "ትንሣኤ (ፋሲካ)", nameEn: "Easter (Fasika)", date: easter },
    {
      id: "patriots",
      nameAm: "የአርበኞች ድል ቀን",
      nameEn: "Patriots' Victory Day",
      date: ethiopianToGregorian(y - 8, 8, 27),
    },
    {
      id: "derg",
      nameAm: "ደርግ የወደቀበት ቀን",
      nameEn: "Downfall of the Derg",
      date: ethiopianToGregorian(y - 8, 9, 20),
    },
    {
      id: "enkutatash",
      nameAm: "እንቁጣጣሽ",
      nameEn: "Ethiopian New Year (Enkutatash)",
      date: ethiopianToGregorian(y - 7, 1, 1),
    },
    { id: "meskel", nameAm: "መስቀል", nameEn: "Finding of the True Cross (Meskel)", date: { year: y, month: 9, day: 27 } },
  ];
  const key = (h: Holiday) => h.date.year * 10000 + h.date.month * 100 + h.date.day;
  return list.sort((a, b) => key(a) - key(b));
}
