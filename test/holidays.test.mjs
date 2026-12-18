import test from "node:test";
import assert from "node:assert/strict";
import { ethiopianHolidays } from "../dist/index.js";

const asMap = (y) =>
  Object.fromEntries(ethiopianHolidays(y).map((h) => [h.id, `${h.date.month}-${h.date.day}`]));

// Cross-checked with officeholidays.com for 2026 and 2027.
test("2026 dates", () => {
  const m = asMap(2026);
  assert.deepEqual(m, {
    genna: "1-7", timkat: "1-19", adwa: "3-2", siklet: "4-10", labour: "5-1",
    fasika: "4-12", patriots: "5-5", derg: "5-28", enkutatash: "9-11", meskel: "9-27",
  });
});

test("2027 dates, including the Ethiopian leap-year new year on Sep 12", () => {
  const m = asMap(2027);
  assert.equal(m.fasika, "5-2");
  assert.equal(m.siklet, "4-30");
  assert.equal(m.enkutatash, "9-12");
  assert.equal(m.meskel, "9-27");
  assert.equal(m.adwa, "3-2");
});

test("Orthodox Easter for known years", () => {
  for (const [y, md] of [[2023, "4-16"], [2024, "5-5"], [2025, "4-20"], [2026, "4-12"], [2027, "5-2"]]) {
    assert.equal(asMap(y).fasika, md, String(y));
  }
});

test("results are sorted and out-of-range years throw", () => {
  const list = ethiopianHolidays(2026);
  const keys = list.map((h) => h.date.month * 100 + h.date.day);
  assert.deepEqual(keys, [...keys].sort((a, b) => a - b));
  assert.throws(() => ethiopianHolidays(1899), RangeError);
  assert.throws(() => ethiopianHolidays(2100), RangeError);
});
