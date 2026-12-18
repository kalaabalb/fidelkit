library fidelkit;

const maxGeezNumber = 9007199254740991;
const _ones = '፩፪፫፬፭፮፯፰፱';
const _tens = '፲፳፴፵፶፷፸፹፺';

String toGeezNumber(int n) {
  if (n < 1 || n > maxGeezNumber)
    throw RangeError(
        'toGeezNumber expects an integer from 1 to $maxGeezNumber; Ge’ez numerals have no zero. Got $n.');
  String below(int x) {
    final t = x ~/ 10, o = x % 10;
    return '${t > 0 ? _tens[t - 1] : ''}${o > 0 ? _ones[o - 1] : ''}';
  }

  String group(int x) =>
      '${x ~/ 100 > 0 ? '${x ~/ 100 == 1 ? '' : below(x ~/ 100)}፻' : ''}${below(x % 100)}';
  String build(int x) {
    if (x < 10000) return group(x);
    final high = x ~/ 10000, low = x % 10000;
    return '${high == 1 ? '' : build(high)}፼${low == 0 ? '' : group(low)}';
  }

  return build(n);
}

int fromGeezNumber(String text) {
  final s = text.trim();
  if (s.isEmpty) throw RangeError('fromGeezNumber got an empty string.');
  var total = 0, group = 0, current = 0;
  for (final c in s.runes) {
    final ch = String.fromCharCode(c),
        one = _ones.indexOf(ch),
        ten = _tens.indexOf(ch);
    if (one >= 0) {
      current += one + 1;
    } else if (ten >= 0) {
      current += (ten + 1) * 10;
    } else if (ch == '፻') {
      group += (current == 0 ? 1 : current) * 100;
      current = 0;
    } else if (ch == '፼') {
      final g = group + current;
      total = g != 0
          ? (total + g) * 10000
          : total != 0
              ? total * 10000
              : 10000;
      group = 0;
      current = 0;
    } else {
      throw RangeError('fromGeezNumber found a non-numeral character: "$ch".');
    }
  }
  final result = total + group + current;
  if (result > maxGeezNumber) throw RangeError('Ge’ez number is too large.');
  return result;
}

bool isGeezNumber(String text) =>
    text.isNotEmpty && text.runes.every((c) => c >= 0x1369 && c <= 0x137c);

const _units = [
  '',
  'አንድ',
  'ሁለት',
  'ሦስት',
  'አራት',
  'አምስት',
  'ስድስት',
  'ሰባት',
  'ስምንት',
  'ዘጠኝ'
];
const _tensWords = [
  '',
  'አሥር',
  'ሃያ',
  'ሠላሳ',
  'አርባ',
  'ሃምሳ',
  'ስድሳ',
  'ሰባ',
  'ሰማንያ',
  'ዘጠና'
];
List<String> _wordsBelow1000(int n) {
  final out = <String>[], h = n ~/ 100, r = n % 100;
  if (h > 0) out.add(h == 1 ? 'መቶ' : '${_units[h]} መቶ');
  if (r > 10 && r < 20) {
    out.addAll(['አሥራ', _units[r - 10]]);
    return out;
  }
  if (r >= 10) out.add(_tensWords[r ~/ 10]);
  if (r % 10 > 0) out.add(_units[r % 10]);
  return out;
}

String numberToAmharicWords(int n) {
  if (n < 0 || n >= 1000000000000)
    throw RangeError(
        'numberToAmharicWords expects an integer from 0 to 999999999999. Got $n.');
  if (n == 0) return 'ዜሮ';
  final parts = <String>[];
  var rest = n;
  for (final scale in [(1000000000, 'ቢሊዮን'), (1000000, 'ሚሊዮን')]) {
    final count = rest ~/ scale.$1;
    if (count > 0) {
      parts.addAll(_wordsBelow1000(count));
      parts.add(scale.$2);
      rest %= scale.$1;
    }
  }
  final thousands = rest ~/ 1000;
  if (thousands > 0) {
    if (thousands != 1) parts.addAll(_wordsBelow1000(thousands));
    parts.add('ሺህ');
    rest %= 1000;
  }
  parts.addAll(_wordsBelow1000(rest));
  return parts.join(' ');
}

typedef DateParts = ({int year, int month, int day});
const ethiopianMonthsAm = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜን'
];
const ethiopianMonthsEn = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miazia',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume'
];
const _weekdaysAm = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
const _weekdaysEn = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];
int _mod(int a, int b) => (a % b + b) % b;
bool isEthiopianLeapYear(int year) => _mod(year, 4) == 3;
bool isGregorianLeapYear(int year) =>
    year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
int _daysGregorian(int y, int m) {
  if (m < 1 || m > 12)
    throw RangeError('Gregorian month must be 1..12. Got $m.');
  return [
    31,
    isGregorianLeapYear(y) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31
  ][m - 1];
}

int _daysEthiopian(int y, int m) {
  if (m < 1 || m > 13)
    throw RangeError('Ethiopian month must be 1..13. Got $m.');
  return m == 13 ? (isEthiopianLeapYear(y) ? 6 : 5) : 30;
}

int _gregorianJdn(int y, int m, int d) {
  final a = (14 - m) ~/ 12, yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d +
      (153 * mm + 2) ~/ 5 +
      365 * yy +
      yy ~/ 4 -
      yy ~/ 100 +
      yy ~/ 400 -
      32045;
}

DateParts _jdnGregorian(int j) {
  final a = j + 32044,
      b = (4 * a + 3) ~/ 146097,
      c = a - (146097 * b) ~/ 4,
      d = (4 * c + 3) ~/ 1461,
      e = c - (1461 * d) ~/ 4,
      m = (5 * e + 2) ~/ 153;
  return (
    day: e - (153 * m + 2) ~/ 5 + 1,
    month: m + 3 - 12 * (m ~/ 10),
    year: 100 * b + d - 4800 + m ~/ 10
  );
}

int _ethiopianJdn(int y, int m, int d) =>
    1723856 + 365 + 365 * (y - 1) + y ~/ 4 + 30 * m + d - 31;
DateParts _jdnEthiopian(int j) {
  final r = _mod(j - 1723856, 1461), n = (r % 365) + 365 * (r ~/ 1460);
  return (
    year: 4 * ((j - 1723856) ~/ 1461) + r ~/ 365 - r ~/ 1460,
    month: n ~/ 30 + 1,
    day: n % 30 + 1
  );
}

DateParts gregorianToEthiopian(int year, int month, int day) {
  if (day < 1 || day > _daysGregorian(year, month))
    throw RangeError('Invalid Gregorian date $year-$month-$day.');
  return _jdnEthiopian(_gregorianJdn(year, month, day));
}

DateParts ethiopianToGregorian(int year, int month, int day) {
  if (day < 1 || day > _daysEthiopian(year, month))
    throw RangeError('Invalid Ethiopian date $year-$month-$day.');
  return _jdnGregorian(_ethiopianJdn(year, month, day));
}

int ethiopianWeekday(int year, int month, int day) {
  _daysEthiopian(year, month);
  if (day < 1 || day > _daysEthiopian(year, month))
    throw RangeError('Invalid Ethiopian date.');
  return _mod(_ethiopianJdn(year, month, day) + 1, 7);
}

String ethiopianMonthName(int month, {String lang = 'am'}) {
  if (month < 1 || month > 13)
    throw RangeError('Ethiopian month must be 1..13. Got $month.');
  return (lang == 'am' ? ethiopianMonthsAm : ethiopianMonthsEn)[month - 1];
}

String formatEthiopian(int year, int month, int day,
    {String lang = 'am', bool weekday = false, bool era = false}) {
  final wd = weekday ? ethiopianWeekday(year, month, day) : -1,
      sep = lang == 'am' ? '፣' : ',';
  final head =
      weekday ? '${(lang == 'am' ? _weekdaysAm : _weekdaysEn)[wd]}$sep ' : '';
  return '$head${ethiopianMonthName(month, lang: lang)} $day $year${era ? (lang == 'am' ? ' ዓ.ም' : ' E.C.') : ''}';
}

/// Normalizes Amharic spelling; defaults match the TypeScript package.
String normalizeAmharic(String text,
    {bool unicode = true,
    Object homophones = true,
    String punctuation = 'ascii',
    String numerals = 'keep'}) {
  var out = unicode ? text : text;
  final families = homophones == true
      ? ['h', 's', 'a', 'ts']
      : homophones == false
          ? <String>[]
          : homophones as List<String>;
  final pairs = <(int, int)>[];
  if (families.contains('h'))
    pairs.addAll([(0x1210, 0x1200), (0x1280, 0x1200)]);
  if (families.contains('s')) pairs.add((0x1220, 0x1230));
  if (families.contains('a')) pairs.add((0x12d0, 0x12a0));
  if (families.contains('ts')) pairs.add((0x1340, 0x1338));
  out = String.fromCharCodes(out.runes.map((cp) {
    for (final p in pairs) {
      final delta = cp - p.$1;
      if (delta >= 0 && delta < 8 && (p.$1 != 0x12d0 || delta < 7))
        return p.$2 + delta;
    }
    return cp;
  }));
  if (punctuation == 'ascii') {
    const map = {
      '፡': ' ',
      '።': '.',
      '፣': ',',
      '፤': ';',
      '፥': ':',
      '፦': ':',
      '፧': '?',
      '፨': '\n'
    };
    out = out.split('').map((c) => map[c] ?? c).join();
  }
  if (numerals == 'arabic')
    out = out.replaceAllMapped(RegExp('[፩-፼]+'), (m) {
      try {
        return '${fromGeezNumber(m[0]!)}';
      } catch (_) {
        return m[0]!;
      }
    });
  return out;
}

const _orders = ['e', 'u', 'i', 'a', 'ie', '', 'o'];
const _rows = <(int, String)>[
  (0x1200, 'h'),
  (0x1208, 'l'),
  (0x1218, 'm'),
  (0x1228, 'r'),
  (0x1230, 's'),
  (0x1238, 'sh'),
  (0x1240, 'q'),
  (0x1260, 'b'),
  (0x1268, 'v'),
  (0x1270, 't'),
  (0x1278, 'ch'),
  (0x1290, 'n'),
  (0x1298, 'ny'),
  (0x12a8, 'k'),
  (0x12b8, 'kh'),
  (0x12c8, 'w'),
  (0x12d8, 'z'),
  (0x12e0, 'zh'),
  (0x12e8, 'y'),
  (0x12f0, 'd'),
  (0x12f8, 'dh'),
  (0x1300, 'j'),
  (0x1308, 'g'),
  (0x1320, 'tt'),
  (0x1328, 'chh'),
  (0x1330, 'pp'),
  (0x1338, 'ts'),
  (0x1348, 'f'),
  (0x1350, 'p'),
];
const _waRows = {
  'l',
  'm',
  'r',
  's',
  'sh',
  'b',
  'v',
  't',
  'ch',
  'n',
  'ny',
  'z',
  'zh',
  'd',
  'dh',
  'j',
  'tt',
  'chh',
  'pp',
  'ts',
  'f',
  'p'
};
const _labialized = <(int, String)>[
  (0x1248, 'qw'),
  (0x1288, 'hw'),
  (0x12b0, 'kw'),
  (0x1310, 'gw')
];
const _labializedSlots = <(int, String)>[
  (0, 'e'),
  (2, 'i'),
  (3, 'a'),
  (4, 'ie'),
  (5, '')
];
final _toFidel = <String, int>{};
final _toLatin = <int, String>{};
int _maxLatinKey = 0;
void _addLatin(String latin, int cp) {
  _toFidel[latin] = cp;
  _toLatin[cp] = latin;
  if (latin.length > _maxLatinKey) _maxLatinKey = latin.length;
}

void _initTransliteration() {
  if (_toFidel.isNotEmpty) return;
  for (final row in _rows) {
    for (var i = 0; i < _orders.length; i++)
      _addLatin('${row.$2}${_orders[i]}', row.$1 + i);
    if (_waRows.contains(row.$2)) _addLatin('${row.$2}wa', row.$1 + 7);
  }
  for (final row in _labialized) {
    for (final slot in _labializedSlots)
      _addLatin('${row.$2}${slot.$2}', row.$1 + slot.$1);
  }
  const glottal = ['a', 'u', 'i', 'aa', 'ie', 'e', 'o'];
  for (var i = 0; i < glottal.length; i++) _addLatin(glottal[i], 0x12a0 + i);
}

(int, int)? _matchLatin(String s, int i) {
  _initTransliteration();
  for (var len = (_maxLatinKey < s.length - i ? _maxLatinKey : s.length - i);
      len > 0;
      len--) {
    final cp = _toFidel[s.substring(i, i + len)];
    if (cp != null) return (cp, len);
  }
  return null;
}

/// Transliterates using fidelkit's reversible scheme (the shared TS contract).
String latinToFidel(String text) {
  final s = text.toLowerCase(), out = StringBuffer();
  var i = 0, afterSyllable = false;
  while (i < s.length) {
    final m = _matchLatin(s, i);
    if (m != null) {
      out.writeCharCode(m.$1);
      i += m.$2;
      afterSyllable = true;
    } else if (s[i] == "'" && afterSyllable && _matchLatin(s, i + 1) != null) {
      i++;
    } else {
      out.write(s[i]);
      i++;
      afterSyllable = false;
    }
  }
  return out.toString();
}

/// Fidel to Latin with the TypeScript port's homophone, punctuation, and Unicode options.
String fidelToLatin(String text,
    {Object homophones = true,
    String punctuation = 'ascii',
    bool unicode = true}) {
  _initTransliteration();
  final input = normalizeAmharic(text,
          unicode: unicode, homophones: homophones, punctuation: punctuation),
      out = StringBuffer();
  final run = <(String, String)>[];
  for (final cp in input.runes) {
    final ch = String.fromCharCode(cp), latin = _toLatin[cp];
    if (latin == null) {
      out.write(ch);
      run.clear();
      continue;
    }
    if (run.isNotEmpty) {
      var start = run.length, span = 0;
      while (start > 0 && span < _maxLatinKey) {
        start--;
        span += run[start].$1.length;
      }
      final tail = run.skip(start).toList();
      final candidate = '${tail.map((e) => e.$1).join()}$latin',
          expected = '${tail.map((e) => e.$2).join()}$ch';
      if (latinToFidel(candidate) != expected) {
        out.write("'");
        run.clear();
      }
    }
    out.write(latin);
    run.add((latin, ch));
  }
  return out.toString();
}

/// A rule-based public holiday date expressed in the Gregorian calendar.
class Holiday {
  const Holiday({
    required this.id,
    required this.nameAm,
    required this.nameEn,
    required this.date,
  });

  final String id;
  final String nameAm;
  final String nameEn;
  final DateParts date;
}

const _holidayRangeError =
    'Holidays are supported for Gregorian years 1900 to 2099';

DateParts _addGregorianDays(DateParts date, int days) {
  final result = DateTime.utc(date.year, date.month, date.day + days);
  return (year: result.year, month: result.month, day: result.day);
}

DateParts _orthodoxEaster(int year) {
  final a = year % 4,
      b = year % 7,
      c = year % 19,
      d = (19 * c + 15) % 30,
      e = (2 * a + 4 * b - d + 34) % 7,
      month = (d + e + 114) ~/ 31,
      day = ((d + e + 114) % 31) + 1;
  return _addGregorianDays((year: year, month: month, day: day), 13);
}

/// Returns the ten rule-based Ethiopian holidays for [gregorianYear], sorted by date.
/// Years outside 1900–2099 throw [RangeError].
List<Holiday> ethiopianHolidays(int gregorianYear) {
  if (gregorianYear < 1900 || gregorianYear > 2099) {
    throw RangeError(_holidayRangeError);
  }
  final y = gregorianYear, easter = _orthodoxEaster(gregorianYear);
  final holidays = <Holiday>[
    Holiday(
        id: 'genna',
        nameAm: 'ገና',
        nameEn: 'Ethiopian Christmas (Genna)',
        date: (year: y, month: 1, day: 7)),
    Holiday(
        id: 'timkat',
        nameAm: 'ጥምቀት',
        nameEn: 'Epiphany (Timkat)',
        date: (year: y, month: 1, day: 19)),
    Holiday(
        id: 'adwa',
        nameAm: 'የዓድዋ ድል በዓል',
        nameEn: 'Victory of Adwa',
        date: ethiopianToGregorian(y - 8, 6, 23)),
    Holiday(
        id: 'siklet',
        nameAm: 'ስቅለት',
        nameEn: 'Good Friday (Siklet)',
        date: _addGregorianDays(easter, -2)),
    Holiday(
        id: 'labour',
        nameAm: 'የሠራተኞች ቀን',
        nameEn: 'Labour Day',
        date: (year: y, month: 5, day: 1)),
    Holiday(
        id: 'fasika',
        nameAm: 'ትንሣኤ (ፋሲካ)',
        nameEn: 'Easter (Fasika)',
        date: easter),
    Holiday(
        id: 'patriots',
        nameAm: 'የአርበኞች ድል ቀን',
        nameEn: "Patriots' Victory Day",
        date: ethiopianToGregorian(y - 8, 8, 27)),
    Holiday(
        id: 'derg',
        nameAm: 'ደርግ የወደቀበት ቀን',
        nameEn: 'Downfall of the Derg',
        date: ethiopianToGregorian(y - 8, 9, 20)),
    Holiday(
        id: 'enkutatash',
        nameAm: 'እንቁጣጣሽ',
        nameEn: 'Ethiopian New Year (Enkutatash)',
        date: ethiopianToGregorian(y - 7, 1, 1)),
    Holiday(
        id: 'meskel',
        nameAm: 'መስቀል',
        nameEn: 'Finding of the True Cross (Meskel)',
        date: (year: y, month: 9, day: 27)),
  ];
  holidays.sort((a, b) {
    final dateA = a.date.year * 10000 + a.date.month * 100 + a.date.day;
    final dateB = b.date.year * 10000 + b.date.month * 100 + b.date.day;
    return dateA.compareTo(dateB);
  });
  return holidays;
}
