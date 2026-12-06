import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeAmharic } from "../dist/index.js";

const vectors = JSON.parse(readFileSync(new URL("../spec/vectors.json", import.meta.url), "utf8"));

test("matches the shared vectors", () => {
  for (const v of vectors.normalize) assert.equal(normalizeAmharic(v.in), v.out, v.in);
});

test("is idempotent", () => {
  for (const v of vectors.normalize) {
    const once = normalizeAmharic(v.in);
    assert.equal(normalizeAmharic(once), once);
  }
});

test("leaves other scripts and punctuation alone", () => {
  assert.equal(normalizeAmharic("Hello, world! 123"), "Hello, world! 123");
});

test("every mapped letter goes to the same order of its target row", () => {
  // [from, to, slots mapped]
  const rows = [[0x1210, 0x1200, 7], [0x1280, 0x1200, 8], [0x1220, 0x1230, 8], [0x12d0, 0x12a0, 7], [0x1340, 0x1338, 7]];
  for (const [from, to, slots] of rows) {
    for (let i = 0; i < slots; i++) {
      assert.equal(normalizeAmharic(String.fromCodePoint(from + i)), String.fromCodePoint(to + i), `U+${(from + i).toString(16)}`);
    }
  }
});

test("8th-slot letters whose sound differs from the target are left unchanged", () => {
  assert.equal(normalizeAmharic("ሗ"), "ሗ"); // HHWA would otherwise become HOA
  assert.equal(normalizeAmharic("ፇ"), "ፇ"); // TZOA would otherwise become TSWA
  assert.equal(normalizeAmharic("ኇ"), "ሇ"); // XOA -> HOA: same sound
  assert.equal(normalizeAmharic("ሧ"), "ሷ"); // SZWA -> SWA: same sound
});

test("only the requested families are collapsed", () => {
  assert.equal(normalizeAmharic("ሐሠዐፀ", { homophones: ["h"] }), "ሀሠዐፀ");
  assert.equal(normalizeAmharic("ሐሠዐፀ", { homophones: false }), "ሐሠዐፀ");
  assert.equal(normalizeAmharic("ሐሠዐፀ"), "ሀሰአጸ");
});

test("punctuation and numerals options", () => {
  assert.equal(normalizeAmharic("ሰላም።", { punctuation: "keep" }), "ሰላም።");
  assert.equal(normalizeAmharic("ዓ.ም ፳፻፲፰", { numerals: "arabic", homophones: false }), "ዓ.ም 2018");
});
