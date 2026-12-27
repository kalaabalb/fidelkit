export {
  toGeezNumber,
  fromGeezNumber,
  isGeezNumber,
  numberToAmharicWords,
  MAX_GEEZ_NUMBER,
} from "./numerals.js";

export {
  gregorianToEthiopian,
  ethiopianToGregorian,
  isEthiopianLeapYear,
  isGregorianLeapYear,
  daysInEthiopianMonth,
  daysInGregorianMonth,
  ethiopianWeekday,
  ethiopianMonthName,
  formatEthiopian,
  todayEthiopian,
  ETHIOPIAN_MONTHS_AM,
  ETHIOPIAN_MONTHS_EN,
  WEEKDAYS_AM,
  WEEKDAYS_EN,
} from "./calendar.js";
export type { DateParts, Lang, FormatOptions } from "./calendar.js";

export { normalizeAmharic } from "./normalize.js";
export type { NormalizeOptions, HomophoneFamily } from "./normalize.js";

export { fidelToLatin, latinToFidel } from "./transliterate.js";
export type { FidelToLatinOptions } from "./transliterate.js";

export { ethiopianHolidays } from "./holidays.js";
export type { Holiday } from "./holidays.js";

export { casualToFidel, casualCandidates } from "./casual.js";
export type { CasualOptions } from "./casual.js";
