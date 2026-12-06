import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fidelToLatin, latinToFidel } from "../dist/index.js";

const vectors = JSON.parse(readFileSync(new URL("../spec/vectors.json", import.meta.url), "utf8"));

// Every code point in the Ethiopic block that the table covers.
const syllables = [];
for (let cp = 0x1200; cp <= 0x135a; cp++) {
  const ch = String.fromCodePoint(cp);
  if (fidelToLatin(ch, { homophones: false }) !== ch) syllables.push(ch);
}

// Small seeded PRNG so failures are reproducible.
function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

test("matches the shared vectors in both directions", () => {
  for (const v of vectors.transliteration) {
    assert.equal(fidelToLatin(v.fidel), v.latin, v.fidel);
    assert.equal(latinToFidel(v.latin), v.fidel, v.latin);
  }
});

test("covers a plausible number of syllables", () => {
  assert.ok(syllables.length >= 250, `only ${syllables.length}`);
});

test("every single syllable round-trips", () => {
  for (const ch of syllables) assert.equal(latinToFidel(fidelToLatin(ch, { homophones: false })), ch, ch);
});

test("every pair of syllables round-trips", () => {
  for (const a of syllables) {
    for (const b of syllables) {
      const text = a + b;
      assert.equal(latinToFidel(fidelToLatin(text, { homophones: false })), text, text);
    }
  }
});

test("random long unbroken runs round-trip", () => {
  const r = rng(42);
  for (let n = 0; n < 3000; n++) {
    let text = "";
    const len = 3 + Math.floor(r() * 40);
    for (let i = 0; i < len; i++) text += syllables[Math.floor(r() * syllables.length)];
    assert.equal(latinToFidel(fidelToLatin(text, { homophones: false })), text, text);
  }
});

test("spaces and punctuation reset the run and survive", () => {
  const text = "ሰላም ሰላም, እንዴት ነህ?";
  assert.equal(latinToFidel(fidelToLatin(text)), text);
});

test("homophones are normalized by default and kept on request", () => {
  assert.equal(fidelToLatin("ሐሙስ"), fidelToLatin("ሀሙስ"));
  assert.equal(fidelToLatin("ሐ", { homophones: false }), "ሐ");
});

test("decoder is case-insensitive and passes other text through", () => {
  assert.equal(latinToFidel("SELAM"), "ሰላም");
  assert.equal(latinToFidel("selam 123!"), "ሰላም 123!");
  assert.equal(latinToFidel("'"), "'");
});

test("an apostrophe only breaks between two syllables", () => {
  assert.equal(latinToFidel("s'he"), "ስሀ");
  assert.equal(latinToFidel("she"), "ሸ");
  assert.equal(latinToFidel("s'"), "ስ'");
});
