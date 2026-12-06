/**
 * Latin <-> Fidel (Ethiopic) transliteration.
 *
 * This is fidelkit's own scheme, built to be unambiguous and reversible, not a
 * standard (SERA, ISO 259 and others differ). The table is generated from the
 * Unicode layout: every consonant row has seven orders, written as suffixes:
 *
 *   1st e   2nd u   3rd i   4th a   5th ie   6th (none)   7th o
 *
 *   ሰ se  ሱ su  ሲ si  ሳ sa  ሴ sie  ስ s  ሶ so
 *
 * The glottal row is vowel-only: አ a, ኡ u, ኢ i, ኣ aa, ኤ ie, እ e, ኦ o.
 *
 * Decoding is greedy longest match, so some sequences are ambiguous on their
 * own (s + he = "she", which also spells ሸ). The encoder detects those and
 * writes an apostrophe between the syllables ("s'he"). The decoder drops an
 * apostrophe that sits between two syllables. Result: for Ethiopic syllables
 * (plus spaces and punctuation), latinToFidel(fidelToLatin(x)) === x, after the
 * optional homophone normalization.
 */

import { normalizeAmharic } from "./normalize.js";
import type { HomophoneFamily } from "./normalize.js";

// Suffix for orders 1..7.
const ORDERS = ["e", "u", "i", "a", "ie", "", "o"];

// [row start code point, Latin consonant]. Homophone rows (ሐ ኀ ሠ ዐ ፀ) are not
// listed: they are normalized into these rows first.
const ROWS: Array<[number, string]> = [
  [0x1200, "h"], [0x1208, "l"], [0x1218, "m"], [0x1228, "r"], [0x1230, "s"],
  [0x1238, "sh"], [0x1240, "q"], [0x1260, "b"], [0x1268, "v"], [0x1270, "t"],
  [0x1278, "ch"], [0x1290, "n"], [0x1298, "ny"], [0x12a8, "k"], [0x12b8, "kh"],
  [0x12c8, "w"], [0x12d8, "z"], [0x12e0, "zh"], [0x12e8, "y"], [0x12f0, "d"],
  [0x12f8, "dh"], [0x1300, "j"], [0x1308, "g"], [0x1320, "tt"], [0x1328, "chh"],
  [0x1330, "pp"], [0x1338, "ts"], [0x1348, "f"], [0x1350, "p"],
];

// Rows whose 8th slot is a "...WA" syllable (checked against Unicode names).
const WA_ROWS = new Set([
  "l", "m", "r", "s", "sh", "b", "v", "t", "ch", "n", "ny", "z", "zh", "d", "dh",
  "j", "tt", "chh", "pp", "ts", "f", "p",
]);

// Labialized rows: slots 0, 2, 3, 4, 5 are populated (qwe, qwi, qwa, qwie, qw).
const LABIALIZED: Array<[number, string]> = [
  [0x1248, "qw"], [0x1288, "hw"], [0x12b0, "kw"], [0x1310, "gw"],
];
const LABIALIZED_SLOTS: Array<[slot: number, suffix: string]> = [
  [0, "e"], [2, "i"], [3, "a"], [4, "ie"], [5, ""],
];

const GLOTTAL_ROW = 0x12a0;
const GLOTTAL_KEYS = ["a", "u", "i", "aa", "ie", "e", "o"];

const TO_FIDEL = new Map<string, number>();
const TO_LATIN = new Map<number, string>();

function add(latin: string, cp: number): void {
  if (TO_FIDEL.has(latin) || TO_LATIN.has(cp)) {
    throw new Error(`fidelkit: duplicate transliteration entry ${latin} / U+${cp.toString(16)}`);
  }
  TO_FIDEL.set(latin, cp);
  TO_LATIN.set(cp, latin);
}

for (const [base, c] of ROWS) {
  ORDERS.forEach((suffix, i) => add(c + suffix, base + i));
  if (WA_ROWS.has(c)) add(c + "wa", base + 7);
}
for (const [base, c] of LABIALIZED) {
  for (const [slot, suffix] of LABIALIZED_SLOTS) add(c + suffix, base + slot);
}
GLOTTAL_KEYS.forEach((key, i) => add(key, GLOTTAL_ROW + i));

let MAX_KEY = 0;
for (const key of TO_FIDEL.keys()) MAX_KEY = Math.max(MAX_KEY, key.length);

function matchAt(s: string, i: number): { cp: number; len: number } | undefined {
  for (let len = Math.min(MAX_KEY, s.length - i); len > 0; len--) {
    const cp = TO_FIDEL.get(s.substr(i, len));
    if (cp !== undefined) return { cp, len };
  }
  return undefined;
}

/**
 * Latin to Fidel. Input is lower-cased. An apostrophe between two syllables is a
 * break marker and is dropped; anything that is not a syllable passes through.
 */
export function latinToFidel(text: string): string {
  const s = text.toLowerCase();
  let out = "";
  let i = 0;
  let afterSyllable = false;
  while (i < s.length) {
    const m = matchAt(s, i);
    if (m) {
      out += String.fromCodePoint(m.cp);
      i += m.len;
      afterSyllable = true;
    } else if (s[i] === "'" && afterSyllable && matchAt(s, i + 1)) {
      i += 1; // syllable break
    } else {
      out += s[i];
      i += 1;
      afterSyllable = false;
    }
  }
  return out;
}

export interface FidelToLatinOptions {
  /** Collapse homophone letter families first (ሐ -> ሀ ...). Default true. */
  homophones?: boolean | HomophoneFamily[];
  /** Map Ethiopic punctuation to ASCII ("ascii", default) or keep it. */
  punctuation?: "ascii" | "keep";
  /** Apply Unicode NFC first. Default true. */
  unicode?: boolean;
}

/**
 * Fidel to Latin. Syllables outside the table (for example ሗ, numerals, other
 * scripts) pass through unchanged. The result can be read back by
 * {@link latinToFidel}.
 */
export function fidelToLatin(text: string, options: FidelToLatinOptions = {}): string {
  const { homophones = true, punctuation = "ascii", unicode = true } = options;
  const input = normalizeAmharic(text, { unicode, homophones, punctuation, numerals: "keep" });

  let out = "";
  // Syllables of the current unbroken run, so ambiguity is checked as the decoder sees it.
  let run: Array<{ latin: string; ch: string }> = [];

  for (const ch of input) {
    const latin = TO_LATIN.get(ch.codePointAt(0) as number);
    if (latin === undefined) {
      out += ch;
      run = [];
      continue;
    }
    if (run.length) {
      // Only syllables starting within MAX_KEY characters of the end can be re-tokenized.
      let start = run.length;
      let span = 0;
      while (start > 0 && span < MAX_KEY) {
        start -= 1;
        span += run[start].latin.length;
      }
      const tail = run.slice(start);
      const candidate = tail.map((t) => t.latin).join("") + latin;
      const expected = tail.map((t) => t.ch).join("") + ch;
      if (latinToFidel(candidate) !== expected) {
        out += "'";
        run = [];
      }
    }
    out += latin;
    run.push({ latin, ch });
  }
  return out;
}
