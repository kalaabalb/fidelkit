/**
 * Ge'ez (Ethiopic) numerals.
 *
 * Unicode block layout (verified against the Unicode character names):
 *   U+1369..U+1371  ፩..፱  1..9
 *   U+1372..U+137A  ፲..፺  10..90
 *   U+137B          ፻     100
 *   U+137C          ፼     10 000
 *
 * There is no symbol for zero, so zero and negative numbers are rejected.
 * Examples: 100 -> ፻, 1000 -> ፲፻, 2018 -> ፳፻፲፰, 10 000 -> ፼, 1 000 000 -> ፻፼.
 */
const ONES = "፩፪፫፬፭፮፯፰፱";
const TENS = "፲፳፴፵፶፷፸፹፺";
const HUNDRED = "፻";
const TEN_THOUSAND = "፼";
/** Largest value this module will convert (it must stay an exact JS integer). */
export const MAX_GEEZ_NUMBER = Number.MAX_SAFE_INTEGER;
function below100(n) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return (tens ? TENS[tens - 1] : "") + (ones ? ONES[ones - 1] : "");
}
// 1..9999: the hundreds count is written before ፻, except that 100 is just ፻.
function group(n) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    let out = "";
    if (hundreds)
        out += (hundreds === 1 ? "" : below100(hundreds)) + HUNDRED;
    return out + below100(rest);
}
/** Convert a positive integer to Ge'ez numerals. Throws RangeError otherwise. */
export function toGeezNumber(n) {
    if (!Number.isInteger(n) || n < 1 || n > MAX_GEEZ_NUMBER) {
        throw new RangeError(`toGeezNumber expects an integer from 1 to ${MAX_GEEZ_NUMBER}; Ge'ez numerals have no zero. Got ${n}.`);
    }
    return build(n);
}
function build(n) {
    if (n < 10000)
        return group(n);
    const high = Math.floor(n / 10000);
    const low = n % 10000;
    // 10 000 is ፼ alone; 20 000 is ፳፼; 10 000 x 10 000 is ፼፼.
    return (high === 1 ? "" : build(high)) + TEN_THOUSAND + (low ? group(low) : "");
}
/**
 * Parse Ge'ez numerals to a number. Lenient: it accepts non-canonical
 * spellings such as ፩፻ for 100. Throws RangeError on any other character.
 */
export function fromGeezNumber(text) {
    const s = text.trim();
    if (!s)
        throw new RangeError("fromGeezNumber got an empty string.");
    let total = 0;
    let groupValue = 0;
    let current = 0;
    for (const ch of s) {
        const one = ONES.indexOf(ch);
        const ten = TENS.indexOf(ch);
        if (one >= 0) {
            current += one + 1;
        }
        else if (ten >= 0) {
            current += (ten + 1) * 10;
        }
        else if (ch === HUNDRED) {
            groupValue += (current || 1) * 100;
            current = 0;
        }
        else if (ch === TEN_THOUSAND) {
            const g = groupValue + current;
            total = g ? (total + g) * 10000 : total ? total * 10000 : 10000;
            groupValue = 0;
            current = 0;
        }
        else {
            throw new RangeError(`fromGeezNumber found a non-numeral character: ${JSON.stringify(ch)}.`);
        }
    }
    const result = total + groupValue + current;
    if (!Number.isSafeInteger(result))
        throw new RangeError("Ge'ez number is too large.");
    return result;
}
/** True when every character is a Ge'ez numeral (፩..፼). */
export function isGeezNumber(text) {
    return text.length > 0 && /^[፩-፼]+$/u.test(text);
}
// ---------------------------------------------------------------------------
// Number to Amharic words
// ---------------------------------------------------------------------------
// Spelling choices below are the common ones. Amharic has accepted variants
// (for example ሦስት/ሶስት, አሥር/አስር); `normalizeAmharic` makes them comparable.
const UNITS = ["", "አንድ", "ሁለት", "ሦስት", "አራት", "አምስት", "ስድስት", "ሰባት", "ስምንት", "ዘጠኝ"];
const TENS_WORDS = ["", "አሥር", "ሃያ", "ሠላሳ", "አርባ", "ሃምሳ", "ስድሳ", "ሰባ", "ሰማንያ", "ዘጠና"];
const TEEN_PREFIX = "አሥራ";
const HUNDRED_WORD = "መቶ";
const THOUSAND_WORD = "ሺህ";
const SCALES = [
    [1_000_000_000, "ቢሊዮን"],
    [1_000_000, "ሚሊዮን"],
];
function wordsBelow1000(n) {
    const out = [];
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    if (hundreds)
        out.push(hundreds === 1 ? HUNDRED_WORD : `${UNITS[hundreds]} ${HUNDRED_WORD}`);
    if (rest > 10 && rest < 20) {
        // 11..19 are "አሥራ" + unit (አሥራ አንድ), not "አሥር" + unit.
        out.push(TEEN_PREFIX, UNITS[rest - 10]);
        return out;
    }
    if (rest >= 10)
        out.push(TENS_WORDS[Math.floor(rest / 10)]);
    if (rest % 10)
        out.push(UNITS[rest % 10]);
    return out;
}
/**
 * Spell a non-negative integer in Amharic words, e.g. 2026 -> "ሁለት ሺህ ሃያ ስድስት".
 * Supports 0 up to 999 999 999 999 (just under a trillion).
 */
export function numberToAmharicWords(n) {
    if (!Number.isInteger(n) || n < 0 || n >= 1_000_000_000_000) {
        throw new RangeError(`numberToAmharicWords expects an integer from 0 to 999999999999. Got ${n}.`);
    }
    if (n === 0)
        return "ዜሮ";
    const parts = [];
    let rest = n;
    for (const [size, word] of SCALES) {
        const count = Math.floor(rest / size);
        if (count) {
            parts.push(...wordsBelow1000(count), word);
            rest %= size;
        }
    }
    const thousands = Math.floor(rest / 1000);
    if (thousands) {
        // 1000 is just "ሺህ"; 2000 is "ሁለት ሺህ".
        parts.push(...(thousands === 1 ? [] : wordsBelow1000(thousands)), THOUSAND_WORD);
        rest %= 1000;
    }
    parts.push(...wordsBelow1000(rest));
    return parts.join(" ");
}
//# sourceMappingURL=numerals.js.map