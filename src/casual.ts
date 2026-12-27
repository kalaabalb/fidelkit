/**
 * Casual Latin typing to Fidel: the way people actually text Amharic.
 *
 * `latinToFidel` is strict and reversible ("selam" -> ሰላም, but "nachihu" is
 * ናቺሁ). People do not type like that. They write "nachihu" for ናችሁ, where
 * the "i" is only a filler vowel (the 6th order), "Tena" for ጤና, "ityopia" for
 * ኢትዮጵያ. Casual spelling is lossy, so a single answer is sometimes a guess.
 * This module gives you both: `casualToFidel` returns the best guess, and
 * `casualCandidates` returns ranked alternatives for a keyboard suggestion bar.
 *
 * Rules (all applied before the strict table):
 *   - T, C, P (capitals) are the ejectives ጠ ጨ ጰ; t' ch' p' s' work too.
 *   - "gn" and "ñ" are ኘ-row (ny); "th" is t; doubled consonants collapse.
 *   - ee is ie (5th order); oo, uu, ii collapse.
 *   - "k" may be ቀ-row (q): "konjo" = ቆንጆ is a candidate.
 *   - "i" between consonants is a filler (6th order): "nachihu" = ናችሁ.
 *     "i" before a vowel is a filler plus a glide: "pia" = ፕያ.
 *     Word-initial "i" and word-final "i" are real vowels.
 *   - A small dictionary of common words overrides the rules.
 */

import { latinToFidel } from "./transliterate.js";

export interface CasualOptions {
  /** Use the built-in word list first. Default true. */
  dictionary?: boolean;
  /** "keep" leaves , . ; as typed; "ethiopic" maps them to ፣ ። ፤. Default "keep". */
  punctuation?: "keep" | "ethiopic";
}

// Common words, keyed by the usual casual spellings. Kept deliberately small.
const WORDS: Record<string, string> = {
  selam: "ሰላም", endet: "እንዴት", endiet: "እንዴት", nachihu: "ናችሁ", nachu: "ናችሁ",
  ityopia: "ኢትዮጵያ", ityopya: "ኢትዮጵያ", ityoppya: "ኢትዮጵያ", ethiopia: "ኢትዮጵያ",
  amarigna: "አማርኛ", amharic: "አማርኛ", amarinya: "አማርኛ", amarna: "አማርኛ",
  tena: "ጤና", yistilign: "ይስጥልኝ", ameseginalehu: "አመሰግናለሁ", ameseginalew: "አመሰግናለሁ",
  ewedihalehu: "እወድሃለሁ", dehna: "ደህና", dena: "ደህና", betam: "በጣም", ishi: "እሺ", eshi: "እሺ",
  konjo: "ቆንጆ", adis: "አዲስ", addis: "አዲስ", abeba: "አበባ", yelem: "የለም", new: "ነው",
  min: "ምን", meche: "መቼ", yet: "የት", wedet: "ወዴት", lemin: "ለምን", ena: "እና",
  ewnet: "እውነት", fikir: "ፍቅር", gobez: "ጎበዝ", tiru: "ጥሩ", ayzoh: "አይዞህ",
  tolo: "ቶሎ", buna: "ቡና", bunna: "ቡና", injera: "እንጀራ", meskel: "መስቀል",
  timket: "ጥምቀት", enkutatash: "እንቁጣጣሽ", gena: "ገና", chewata: "ጨዋታ", dabo: "ዳቦ",
};

const VOWELS = "aeiou";
const isV = (c: string | undefined): boolean => c !== undefined && VOWELS.includes(c);

function prepare(word: string): string {
  let w = word.replace(/’/g, "'").replace(/ñ/gi, "ny");
  w = w.replace(/T/g, "tt").replace(/C(?!h)/g, "chh").replace(/Ch/g, "chh").replace(/P/g, "pp");
  w = w.toLowerCase();
  w = w.replace(/ch'/g, "chh").replace(/ts'|s'/g, "ts").replace(/t'/g, "tt").replace(/p'/g, "pp");
  w = w.replace(/gn/g, "ny").replace(/th/g, "t");
  w = w.replace(/([bdfgjklmnqrsvwyz])\1+/g, "$1").replace(/(?<!c)hh+/g, "h");
  w = w.replace(/ee/g, "ie").replace(/oo/g, "o").replace(/uu/g, "u").replace(/ii/g, "i");
  w = w.replace(/([^a])aa/g, "$1a");
  return w;
}

const MAX_EVENTS = 8;

/** Rewrite a prepared casual word into the strict scheme. `flip` toggles guesses. */
function toStrict(w: string, flip: ReadonlySet<number>): { strict: string; events: number } {
  let out = "";
  let ev = 0;
  const flipped = (): boolean => {
    const k = ev++;
    return k < MAX_EVENTS && flip.has(k);
  };
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    const prev = w[i - 1];
    const next = w[i + 1];
    if (c === "i") {
      if (next === "e") { out += "ie"; i += 1; continue; }
      if (i === 0 || isV(prev)) { out += "i"; continue; }
      if (next === undefined) { out += "i"; continue; }
      if (isV(next)) { out += flipped() ? "i" : "'y"; continue; }
      out += flipped() ? "i" : "'";
      continue;
    }
    if (c === "e" && i > 0 && !isV(prev)) { out += flipped() ? "ie" : "e"; continue; }
    if (c === "c" && next === "h" && w[i + 2] !== "h" && prev !== "c") {
      out += flipped() ? "chh" : "ch"; i += 1; continue;
    }
    if (c === "t" && next !== "t" && next !== "s" && prev !== "t") { out += flipped() ? "tt" : "t"; continue; }
    if (c === "k" && next !== "h" && next !== "w") { out += flipped() ? "q" : "k"; continue; }
    if (c === "p" && next !== "p" && prev !== "p") { out += flipped() ? "pp" : "p"; continue; }
    out += c;
  }
  return { strict: out, events: Math.min(ev, MAX_EVENTS) };
}

function wordCandidates(word: string, limit: number, dictionary: boolean): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  const push = (s: string): void => { if (!seen.has(s)) { seen.add(s); result.push(s); } };
  if (dictionary) {
    const hit = WORDS[word.toLowerCase()];
    if (hit) push(hit);
  }
  const w = prepare(word);
  const { events } = toStrict(w, new Set());
  // Subsets of toggles, fewest toggles first, so the likeliest alternatives come early.
  const subsets: number[][] = [[]];
  for (let size = 1; size <= Math.min(events, 3); size++) {
    const rec = (start: number, cur: number[]): void => {
      if (cur.length === size) { subsets.push(cur.slice()); return; }
      for (let k = start; k < events; k++) { cur.push(k); rec(k + 1, cur); cur.pop(); }
    };
    rec(0, []);
  }
  for (const s of subsets) {
    push(latinToFidel(toStrict(w, new Set(s)).strict));
    if (result.length >= limit) break;
  }
  return result.slice(0, limit);
}

/** Ranked Fidel spellings for one casual Latin word (best first). */
export function casualCandidates(word: string, limit = 6): string[] {
  return wordCandidates(word, Math.max(1, limit), true);
}

const PUNCT: Record<string, string> = { ",": "፣", ".": "።", ";": "፤" };

/** Best-guess Fidel for casual Latin text. Non-letters pass through. */
export function casualToFidel(text: string, options: CasualOptions = {}): string {
  const { dictionary = true, punctuation = "keep" } = options;
  const out = text.replace(/[A-Za-zñÑ][A-Za-zñÑ'’]*/g, (word) => {
    const trimmed = word.replace(/['’]+$/, "");
    const tail = word.slice(trimmed.length);
    return wordCandidates(trimmed, 1, dictionary)[0] + tail;
  });
  return punctuation === "ethiopic" ? out.replace(/[,.;]/g, (m) => PUNCT[m]) : out;
}
