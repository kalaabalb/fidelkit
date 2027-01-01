# fidelkit

Amharic and Ethiopic text tools in one small package: Ge'ez numerals, Ethiopian calendar conversion, numbers in Amharic words, text normalization, and Latin ⇄ Fidel transliteration.

- **Zero dependencies.** About 9 KB gzipped (measured with `npm run size`).
- **Works offline.** Everything is plain code and tables; nothing calls a network.
- **Tested.** 30 tests, including a round trip over every day from 1900 to 2100 and shared test vectors in [`spec/vectors.json`](spec/vectors.json) that ports to other languages can reuse.
- **TypeScript types included.** ESM only, for Node 20+ and modern bundlers and browsers.

> **Status: early (v0.1.0).** The month and weekday names, number words and transliteration scheme have not yet been reviewed by a native Amharic speaker, so expect corrections. Issues with exact spellings are very welcome. **[Try the offline playground](https://kalaabalb.github.io/fidelkit/)** and the [scroll story](https://kalaabalb.github.io/fidelkit/story.html) (source in [`docs/`](docs/); rebuild with `npm run site`). See [Roadmap](#roadmap).

## Install

```bash
npm install fidelkit
```

Dart/Flutter: the port lives in [`dart/`](dart/) and shares the same test vectors ([pub.dev/packages/fidelkit](https://pub.dev/packages/fidelkit): `dart pub add fidelkit`).

To work on the library itself, clone the repo and run:

```bash
npm install
npm test
```

## Use

```ts
import {
  toGeezNumber, fromGeezNumber, numberToAmharicWords,
  gregorianToEthiopian, ethiopianToGregorian, formatEthiopian,
  normalizeAmharic, fidelToLatin, latinToFidel,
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

fidelToLatin("አዲስ አበባ");   // "adis abeba"
latinToFidel("selam");       // "ሰላም"
```

## Command line

```bash
npx fidelkit fidel selam        # ሰላም
npx fidelkit type selam endet   # ሰላም እንዴት
npx fidelkit geez 123           # ፻፳፫
npx fidelkit words 2026         # ሁለት ሺህ ሃያ ስድስት
npx fidelkit date 2026-09-11    # ዓርብ፣ መስከረም 1 2019 ዓ.ም
npx fidelkit help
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

### Holidays

```ts
import { ethiopianHolidays } from "fidelkit";
ethiopianHolidays(2026); // Genna, Timkat, Adwa, Siklet, Fasika, Enkutatash, Meskel ...
```

Covers the holidays that follow fixed or computable rules, for Gregorian years 1900 to 2099, with Amharic and English names. Eid al-Fitr, Eid al-Adha and Mawlid are not included because they depend on moon sighting. Dates were checked against published 2026 and 2027 lists, but they are observed dates, not a legal gazette. Amharic holiday names have not yet been reviewed by a native speaker.

### Transliteration

`fidelToLatin(text)` and `latinToFidel(text)` convert between Fidel and a Latin spelling. The scheme is this library's own (not SERA or ISO), and is built so that it can be read back:

| Order | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Suffix | e | u | i | a | ie | (none) | o |
| Example | ሰ se | ሱ su | ሲ si | ሳ sa | ሴ sie | ስ s | ሶ so |

Consonants: h l m r s sh q b v t ch n ny k kh w z zh y d dh j g, and tt (ጠ), chh (ጨ), pp (ጰ), ts (ጸ), f, p. Labialized rows use `w` (ቋ qwa, ኳ kwa), as do the 8th-slot forms (ሷ swa). The glottal row is vowel-only: አ a, ኡ u, ኢ i, ኣ aa, ኤ ie, እ e, ኦ o.

Some sequences are ambiguous on their own: ስ + ሀ would read as ሸ ("she"). The encoder writes an apostrophe where that happens (`s'he`), and the decoder drops an apostrophe between two syllables. For Ethiopic syllables, spaces and punctuation, `latinToFidel(fidelToLatin(x))` equals `x` once homophones are normalized (the tests check every syllable, every pair, and thousands of random runs). Pass `{ homophones: false }` to keep ሐ ሠ ዐ ፀ as they are (they then pass through untransliterated).

### Casual typing (how people text it)

`casualToFidel(text)` converts the way people actually write Amharic in Latin letters, which `latinToFidel` (strict, reversible) does not: `selam endet nachihu` becomes `ሰላም እንዴት ናችሁ`.

```ts
casualToFidel("selam endet nachihu");      // ሰላም እንዴት ናችሁ
casualToFidel("beTam");                    // በጣም   (capital T is ጠ)
casualCandidates("konjo");                 // ["ቆንጆ", "ኮንጆ"]  ranked, for a suggestion bar
```

Casual spelling is lossy: one spelling can stand for several Amharic words, so this is a best guess, and `casualCandidates(word)` gives ranked alternatives for a keyboard to offer. The rules: capital `T`, `C`, `P` (or `t'`, `ch'`, `p'`) are the ጠ ጨ ጰ rows; `gn` is ኝ; `ee` is the 5th order; an `i` between consonants is just a filler vowel (`nachihu` is ናችሁ); doubled consonants collapse; a small built-in word list (greetings, common words) wins first. Shared test vectors live in `spec/casual-vectors.json` so ports agree. The word list and rules need native-speaker review.

## Limitations

- **Normalization is lossy.** It cannot be undone, and it changes some real words: ዓ.ም ("E.C.") becomes ኣ.ም, because ዓ (4th order of ዐ) maps to ኣ (4th order of አ). Keep the original text for display and normalize only for matching.
- **Spellings need native review.** Month names, weekday names and the number words use common spellings; Amharic allows variants (for example ሦስት/ሶስት, አሥር/አስር). If you spot a wrong or unusual spelling, please open an issue.
- **Transliteration** is lower-case only, drops case and the original homophone choice, and leaves syllables outside the table (such as ሗ) unchanged. Text that mixes Latin letters into Fidel, or contains a literal apostrophe between syllables, will not round-trip. The conventions (for example አ = a, ኣ = aa, ጠ = tt) are a design choice; native-speaker feedback is welcome.
- **Number words** cover cardinal numbers only, with no ordinals, fractions or negatives.
- **The date layout** produced by `formatEthiopian` is this library's own convention, not a standard.
- **Not yet covered:** moveable holidays, historical calendar reform dates, Tigrinya and Oromo calendar names.

## Roadmap

- [x] Latin ⇄ Fidel transliteration with a documented scheme and round-trip tests
- [x] Web playground that works offline ([live](https://kalaabalb.github.io/fidelkit/))
- [x] Publish to npm (v0.1.0); v0.2.0 onward is published from GitHub Actions with provenance
- [x] Dart port for Flutter, reusing `spec/vectors.json` (in `dart/`, published as v0.1.0 on pub.dev)
- [x] Ethiopian holidays (rule-based; Muslim holidays excluded)
- [x] Casual typing engine for keyboards (`casualToFidel`, `casualCandidates`)
- [ ] Android keyboard and Linux input method built on it

## Built with fidelkit

- [fidel-editor](https://github.com/kalaabalb/fidel-editor): a layer-based editor for Ethiopic lettering (logos, posters, short animations) that uses the same transliteration scheme.
- [fidel-keyboard](https://github.com/kalaabalb/fidel-keyboard): an Android keyboard that ports the typing engine to Kotlin (work in progress).

## Contributing

Corrections to spellings, new test vectors and bug reports are all welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
