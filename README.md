# fidelkit

Amharic and Ethiopic text tools in one small package: Ge'ez numerals, Ethiopian calendar conversion, numbers in Amharic words, and text normalization.

- **Zero dependencies.** About 6 KB gzipped (measured with `npm run size`).
- **Works offline.** Everything is plain code and tables; nothing calls a network.
- **Tested.** 21 tests, including a round trip over every day from 1900 to 2100 and shared test vectors in [`spec/vectors.json`](spec/vectors.json) that ports to other languages can reuse.
- **TypeScript types included.** ESM only, for Node 20+ and modern bundlers and browsers.

> **Status: early (v0.1.0), not yet published to npm.** Transliteration (Latin ⇄ Fidel) and a web playground are planned but **not built yet**. See [Roadmap](#roadmap).

## Install

Not on npm yet. From a clone:

```bash
npm install
npm test
```

## Use

```ts
import {
  toGeezNumber, fromGeezNumber, numberToAmharicWords,
  gregorianToEthiopian, ethiopianToGregorian, formatEthiopian,
  normalizeAmharic,
} from "fidelkit";

toGeezNumber(2018);            // "፳፻፲፰"
fromGeezNumber("፻፳፫");         // 123
numberToAmharicWords(2026);    // "ሁለት ሺህ ሃያ ስድስት"

const e = gregorianToEthiopian(2026, 11, 20);   // { year: 2019, month: 3, day: 11 }
formatEthiopian(e.year, e.month, e.day, { weekday: true, era: true });
// "ዓርብ፣ ኅዳር 11 2019 ዓ.ም"
formatEthiopian(e.year, e.month, e.day, { lang: "en", weekday: true, era: true });
// "Friday, Hidar 11 2019 E.C."

ethiopianToGregorian(2019, 1, 1);  // { year: 2026, month: 9, day: 11 }

normalizeAmharic("ሐሙስ ፀሐይ ሠላም።");  // "ሀሙስ ጸሀይ ሰላም."
```

## What it does

### Ge'ez numerals

`toGeezNumber(n)` and `fromGeezNumber(text)` convert between integers and Ge'ez numerals (፩ ፲ ፻ ፼). There is no zero in Ge'ez numerals, so zero, negatives and fractions throw `RangeError`. Parsing is lenient (`፩፻` is accepted as 100); output is canonical.

`numberToAmharicWords(n)` spells an integer from 0 to 999,999,999,999.

### Ethiopian calendar

Converts both ways through the Julian Day Number. 12 months of 30 days plus Pagume (5 days, or 6 when `year % 4 === 3`). Invalid dates throw `RangeError`. Also: `isEthiopianLeapYear`, `daysInEthiopianMonth`, `ethiopianWeekday`, `ethiopianMonthName`, `formatEthiopian`, `todayEthiopian`.

The test suite checks the conversion against known New Year dates (for example 1 Meskerem 2000 E.C. = 12 September 2007) and round-trips every day from 1900 to 2100. Dates are proleptic outside that range and have not been checked against historical sources.

### Normalization

`normalizeAmharic(text, options)` collapses letter families that sound the same, so searches and comparisons match regardless of spelling:

| Family option | Maps | Example |
| --- | --- | --- |
| `h` | ሐ ኀ → ሀ | ሐሙስ → ሀሙስ |
| `s` | ሠ → ሰ | ሠላም → ሰላም |
| `a` | ዐ → አ | ዐ → አ |
| `ts` | ፀ → ጸ | ፀሐይ → ጸሀይ |

Each syllable keeps its vowel order (ሔ → ሄ). The rare 8th-slot letters ሗ and ፇ are left unchanged, because their sounds differ from the letters in the target row. Other options: Ethiopic punctuation to ASCII (default), Ge'ez numerals to digits, Unicode NFC.

## Limitations

- **Normalization is lossy.** It cannot be undone, and it changes some real words: ዓ.ም ("E.C.") becomes ኣ.ም, because ዓ (4th order of ዐ) maps to ኣ (4th order of አ). Keep the original text for display and normalize only for matching.
- **Spellings need native review.** Month names, weekday names and the number words use common spellings; Amharic allows variants (for example ሦስት/ሶስት, አሥር/አስር). If you spot a wrong or unusual spelling, please open an issue.
- **Number words** cover cardinal numbers only, with no ordinals, fractions or negatives.
- **The date layout** produced by `formatEthiopian` is this library's own convention, not a standard.
- **Not yet covered:** moveable holidays, historical calendar reform dates, Tigrinya and Oromo calendar names.

## Roadmap

- [ ] Latin ⇄ Fidel transliteration as a standalone function (no UI framework needed), with a documented scheme and round-trip tests
- [ ] Web playground that works offline
- [ ] Publish to npm with provenance
- [ ] Dart port for Flutter, reusing `spec/vectors.json`
- [ ] Fixed Ethiopian holidays

## Contributing

Corrections to spellings, new test vectors and bug reports are all welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
