import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  gregorianToEthiopian, ethiopianToGregorian, isEthiopianLeapYear, daysInEthiopianMonth,
  ethiopianWeekday, formatEthiopian, ethiopianMonthName,
} from "../dist/index.js";

const vectors = JSON.parse(readFileSync(new URL("../spec/vectors.json", import.meta.url), "utf8"));
const parts = ([year, month, day]) => ({ year, month, day });

test("known New Year anchors convert in both directions", () => {
  for (const a of vectors.calendarAnchors) {
    assert.deepEqual(gregorianToEthiopian(...a.gregorian), parts(a.ethiopian), `${a.note} G->E`);
    assert.deepEqual(ethiopianToGregorian(...a.ethiopian), parts(a.gregorian), `${a.note} E->G`);
  }
});

test("leap year rule is year % 4 === 3", () => {
  for (const y of vectors.leapYears.ethiopianLeap) assert.equal(isEthiopianLeapYear(y), true, `y=${y}`);
  for (const y of vectors.leapYears.ethiopianCommon) assert.equal(isEthiopianLeapYear(y), false, `y=${y}`);
  assert.equal(daysInEthiopianMonth(2015, 13), 6);
  assert.equal(daysInEthiopianMonth(2016, 13), 5);
  assert.equal(daysInEthiopianMonth(2016, 1), 30);
});

test("round trip every day from 1900 to 2100 and stay consecutive", () => {
  let prev = null;
  const start = Date.UTC(1900, 0, 1);
  const end = Date.UTC(2100, 11, 31);
  for (let t = start; t <= end; t += 86400000) {
    const d = new Date(t);
    const g = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
    const e = gregorianToEthiopian(...g);
    assert.deepEqual(ethiopianToGregorian(e.year, e.month, e.day), parts(g), `back from ${JSON.stringify(e)}`);
    if (prev) {
      const sameMonth = e.year === prev.year && e.month === prev.month && e.day === prev.day + 1;
      const nextMonth = e.year === prev.year && e.month === prev.month + 1 && e.day === 1 && prev.day === daysInEthiopianMonth(prev.year, prev.month);
      const nextYear = e.year === prev.year + 1 && e.month === 1 && e.day === 1 && prev.month === 13 && prev.day === daysInEthiopianMonth(prev.year, 13);
      assert.ok(sameMonth || nextMonth || nextYear, `not consecutive after ${JSON.stringify(prev)} -> ${JSON.stringify(e)}`);
    }
    prev = e;
  }
});

test("weekday agrees with JavaScript's Date", () => {
  for (const g of [[2024, 9, 11], [2000, 1, 1], [1999, 12, 31], [2026, 11, 20], [2100, 2, 28]]) {
    const e = gregorianToEthiopian(...g);
    assert.equal(ethiopianWeekday(e.year, e.month, e.day), new Date(Date.UTC(...[g[0], g[1] - 1, g[2]])).getUTCDay());
  }
});

test("formatting", () => {
  assert.equal(formatEthiopian(2017, 1, 1), "መስከረም 1 2017");
  assert.equal(formatEthiopian(2017, 1, 1, { era: true }), "መስከረም 1 2017 ዓ.ም");
  assert.equal(formatEthiopian(2017, 1, 1, { lang: "en", era: true }), "Meskerem 1 2017 E.C.");
  // 11 September 2024 was a Wednesday.
  assert.equal(formatEthiopian(2017, 1, 1, { lang: "en", weekday: true }), "Wednesday, Meskerem 1 2017");
  assert.equal(ethiopianMonthName(13), "ጳጉሜን");
});

test("invalid dates are rejected", () => {
  assert.throws(() => ethiopianToGregorian(2016, 13, 6), RangeError); // 2016 is not a leap year
  assert.throws(() => ethiopianToGregorian(2016, 14, 1), RangeError);
  assert.throws(() => ethiopianToGregorian(2016, 2, 31), RangeError);
  assert.throws(() => gregorianToEthiopian(2023, 2, 29), RangeError);
  assert.throws(() => gregorianToEthiopian(2023, 13, 1), RangeError);
  assert.throws(() => gregorianToEthiopian(2023.5, 1, 1), RangeError);
});
