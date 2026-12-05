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

test("every letter of every homophone row maps to the same order of its target row", () => {
  const rows = [[0x1210, 0x1200], [0x1280, 0x1200], [0x1220, 0x1230], [0x12d0, 0x12a0], [0x1340, 0x1338]];
  for (const [from, to] of rows) {
    for (let i = 0; i < 8; i++) {
      const ch = String.fromCodePoint(from + i);
      if (/\p{Cn}/u.test(ch)) continue;
      assert.equal(normalizeAmharic(ch), String.fromCodePoint(to + i), `U+${(from + i).toString(16)}`);
    }
  }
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
