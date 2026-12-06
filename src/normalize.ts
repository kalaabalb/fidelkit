/**
 * Amharic text normalization.
 *
 * Amharic has several letter families that sound the same, and writers use them
 * inconsistently, which breaks search and matching. Normalization maps each
 * family onto one canonical row of the Ethiopic syllable table. It is LOSSY:
 * the original spelling cannot be recovered, so keep the original text if you
 * need to show it back to a reader.
 *
 * The mapping works on the Unicode layout, where every syllable row has its
 * orders (1st..7th, then an 8th slot in some rows) at fixed offsets. The 8th
 * slot is only mapped where both letters have the same sound (see FAMILY_ROWS):
 *   ሐ (U+1210) and ኀ (U+1280) rows  -> ሀ row (U+1200)
 *   ሠ (U+1220) row                  -> ሰ row (U+1230)
 *   ዐ (U+12D0) row                  -> አ row (U+12A0)
 *   ፀ (U+1340) row                  -> ጸ row (U+1338)
 * The order (vowel) of each syllable is preserved: ሔ becomes ሄ, ዓ becomes ኣ.
 */

import { fromGeezNumber, isGeezNumber } from "./numerals.js";

export type HomophoneFamily = "h" | "s" | "a" | "ts";

// [from row start, to row start, number of slots mapped]. Slots 1-7 are the seven
// orders and always line up. Slot 8 is only mapped where Unicode names it with the
// same sound on both sides: ኇ (XOA) -> ሇ (HOA) and ሧ (SZWA) -> ሷ (SWA). It is NOT
// mapped for ሗ (HHWA, not HOA) or ፇ (TZOA, not TSWA), which stay unchanged.
const FAMILY_ROWS: Record<HomophoneFamily, Array<[from: number, to: number, slots: number]>> = {
  h: [
    [0x1210, 0x1200, 7], // ሐ -> ሀ
    [0x1280, 0x1200, 8], // ኀ -> ሀ
  ],
  s: [[0x1220, 0x1230, 8]], // ሠ -> ሰ
  a: [[0x12d0, 0x12a0, 7]], // ዐ -> አ
  ts: [[0x1340, 0x1338, 7]], // ፀ -> ጸ
};

const ALL_FAMILIES: HomophoneFamily[] = ["h", "s", "a", "ts"];

const ETHIOPIC_PUNCTUATION: Record<string, string> = {
  "፡": " ", // ፡ word space
  "።": ".", // ። full stop
  "፣": ",", // ፣ comma
  "፤": ";", // ፤ semicolon
  "፥": ":", // ፥ colon
  "፦": ":", // ፦ preface colon
  "፧": "?", // ፧ question mark
  "፨": "\n", // ፨ paragraph separator
};

export interface NormalizeOptions {
  /** Apply Unicode NFC first. Default true. */
  unicode?: boolean;
  /**
   * Collapse homophone letter families. `true` (default) = all families,
   * `false` = none, or pass the families you want: "h" (ሐ ኀ -> ሀ),
   * "s" (ሠ -> ሰ), "a" (ዐ -> አ), "ts" (ፀ -> ጸ).
   */
  homophones?: boolean | HomophoneFamily[];
  /** "ascii" (default) maps ፡ ። ፣ ፤ ፥ ፦ ፧ ፨ to ASCII; "keep" leaves them. */
  punctuation?: "ascii" | "keep";
  /** "keep" (default) or "arabic" to turn Ge'ez numerals into digits. */
  numerals?: "keep" | "arabic";
}

function buildMap(families: HomophoneFamily[]): Map<number, number> {
  const map = new Map<number, number>();
  for (const family of families) {
    for (const [from, to, slots] of FAMILY_ROWS[family]) {
      for (let i = 0; i < slots; i++) map.set(from + i, to + i);
    }
  }
  return map;
}

const MAP_CACHE = new Map<string, Map<number, number>>();

function getMap(families: HomophoneFamily[]): Map<number, number> {
  const key = [...families].sort().join(",");
  let map = MAP_CACHE.get(key);
  if (!map) {
    map = buildMap(families);
    MAP_CACHE.set(key, map);
  }
  return map;
}

/** Normalize Amharic (Ethiopic script) text. See {@link NormalizeOptions}. */
export function normalizeAmharic(text: string, options: NormalizeOptions = {}): string {
  const { unicode = true, homophones = true, punctuation = "ascii", numerals = "keep" } = options;
  let out = unicode ? text.normalize("NFC") : text;

  const families = homophones === true ? ALL_FAMILIES : homophones === false ? [] : homophones;
  if (families.length) {
    const map = getMap(families);
    let replaced = "";
    for (const ch of out) {
      const cp = ch.codePointAt(0) as number;
      const to = map.get(cp);
      replaced += to === undefined ? ch : String.fromCodePoint(to);
    }
    out = replaced;
  }

  if (punctuation === "ascii") {
    out = out.replace(/[፡-፨]/gu, (c) => ETHIOPIC_PUNCTUATION[c]);
  }

  if (numerals === "arabic") {
    out = out.replace(/[፩-፼]+/gu, (run) => {
      if (!isGeezNumber(run)) return run;
      try {
        return String(fromGeezNumber(run));
      } catch {
        return run; // leave malformed runs untouched
      }
    });
  }

  return out;
}
