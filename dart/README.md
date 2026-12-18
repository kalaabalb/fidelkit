# fidelkit for Dart

Pure Dart port of fidelkit with no runtime dependencies. The package is null safe and can be used from Dart and Flutter.

## Install

Add this to `pubspec.yaml`:

```yaml
dependencies:
  fidelkit:
    git:
      url: https://github.com/kalaabalb/fidelkit.git
      path: dart
```

Then run `dart pub get` (or `flutter pub get`).

## Examples

```dart
import 'package:fidelkit/fidelkit.dart';

toGeezNumber(2018); // ፳፻፲፰
fromGeezNumber('፻፳፫'); // 123
numberToAmharicWords(2026); // ሁለት ሺህ ሃያ ስድስት
gregorianToEthiopian(2026, 11, 20); // (year: 2019, month: 3, day: 11)
normalizeAmharic('ሐሙስ።'); // ሀሙስ.
```

`formatEthiopian` accepts `lang`, `weekday`, and `era` named options. `normalizeAmharic` accepts `homophones`, `punctuation`, `numerals`, and `unicode` named options. `fidelToLatin` accepts `homophones`, `punctuation`, and `unicode`; `latinToFidel` decodes case-insensitively and uses apostrophes to disambiguate syllable boundaries. Transliteration follows the shared TypeScript contract.

## Tests

From this directory, run `dart analyze` and `dart test`. The vector tests read the unmodified shared contract at `../spec/vectors.json`.
