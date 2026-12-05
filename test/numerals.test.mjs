import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { toGeezNumber, fromGeezNumber, isGeezNumber, numberToAmharicWords } from "../dist/index.js";

const vectors = JSON.parse(readFileSync(new URL("../spec/vectors.json", import.meta.url), "utf8"));

test("toGeezNumber matches the shared vectors", () => {
  for (const [n, geez] of vectors.geezNumerals) assert.equal(toGeezNumber(n), geez, `n=${n}`);
});

test("fromGeezNumber matches the shared vectors", () => {
  for (const [n, geez] of vectors.geezNumerals) assert.equal(fromGeezNumber(geez), n, geez);
});

test("round trip for 1..30000 and a spread of larger numbers", () => {
  for (let n = 1; n <= 30000; n++) assert.equal(fromGeezNumber(toGeezNumber(n)), n);
  for (const n of [99999, 123456, 999999, 1000001, 12345678, 987654321, 2 ** 40, Number.MAX_SAFE_INTEGER]) {
    assert.equal(fromGeezNumber(toGeezNumber(n)), n, `n=${n}`);
  }
});

test("non-canonical spellings are accepted when parsing", () => {
  assert.equal(fromGeezNumber("፩፻"), 100);
  assert.equal(fromGeezNumber("፩፼"), 10000);
});

test("rejects zero, negatives, fractions and bad input", () => {
  for (const bad of [0, -5, 1.5, NaN, Infinity]) assert.throws(() => toGeezNumber(bad), RangeError);
  assert.throws(() => fromGeezNumber(""), RangeError);
  assert.throws(() => fromGeezNumber("፩a"), RangeError);
});

test("isGeezNumber", () => {
  assert.equal(isGeezNumber("፳፻፲፰"), true);
  assert.equal(isGeezNumber("2018"), false);
  assert.equal(isGeezNumber(""), false);
});

test("numberToAmharicWords matches the shared vectors", () => {
  for (const [n, words] of vectors.numberWords) assert.equal(numberToAmharicWords(n), words, `n=${n}`);
});

test("numberToAmharicWords rejects out-of-range input", () => {
  for (const bad of [-1, 1.2, 1e12]) assert.throws(() => numberToAmharicWords(bad), RangeError);
});
