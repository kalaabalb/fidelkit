import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { casualToFidel, casualCandidates, latinToFidel } from "../dist/index.js";

const v = JSON.parse(readFileSync(new URL("../spec/casual-vectors.json", import.meta.url), "utf8"));

test("rule engine matches the shared vectors", () => {
  for (const c of v.rules) assert.equal(casualToFidel(c.in, { dictionary: false }), c.out, c.in);
});

test("candidate lists contain the expected spelling", () => {
  for (const c of v.candidates) {
    const list = casualCandidates(c.in, 8);
    for (const want of c.includes) assert.ok(list.includes(want), `${c.in}: ${want} not in ${list.join(" ")}`);
  }
});

test("dictionary words come first", () => {
  for (const c of v.dictionary) assert.equal(casualCandidates(c.in)[0], c.first, c.in);
});

test("whole sentences, punctuation and digits", () => {
  for (const c of v.text) {
    assert.equal(casualToFidel(c.in, c.punctuation ? { punctuation: c.punctuation } : {}), c.out, c.in);
  }
});

test("candidates are unique, bounded, and never empty for a letter word", () => {
  for (const w of ["a", "e", "k", "tsegaye", "wondimu", "xyz", "aaaa", "ich"]) {
    const list = casualCandidates(w, 5);
    assert.ok(list.length >= 1 && list.length <= 5, w);
    assert.equal(new Set(list).size, list.length, w);
  }
});

test("strict input that is already unambiguous gives the same answer", () => {
  for (const w of ["selam", "lemlem", "abebe", "bekele", "kebede"]) {
    assert.equal(casualToFidel(w, { dictionary: false }), latinToFidel(w), w);
  }
});

test("non-letters pass through untouched", () => {
  assert.equal(casualToFidel("123 ... ?"), "123 ... ?");
  assert.equal(casualToFidel(""), "");
});
