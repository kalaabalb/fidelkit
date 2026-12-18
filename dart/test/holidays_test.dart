import 'dart:convert';
import 'dart:io';

import 'package:fidelkit/fidelkit.dart';
import 'package:test/test.dart';

Map<String, String> _asMap(int year) => {
      for (final holiday in ethiopianHolidays(year))
        holiday.id: '${holiday.date.month}-${holiday.date.day}',
    };

void main() {
  holidayFixtureTests();
  test('2026 dates', () {
    expect(_asMap(2026), {
      'genna': '1-7',
      'timkat': '1-19',
      'adwa': '3-2',
      'siklet': '4-10',
      'labour': '5-1',
      'fasika': '4-12',
      'patriots': '5-5',
      'derg': '5-28',
      'enkutatash': '9-11',
      'meskel': '9-27',
    });
  });

  test('2027 dates, including the Ethiopian leap-year new year on Sep 12', () {
    final dates = _asMap(2027);
    expect(dates['fasika'], '5-2');
    expect(dates['siklet'], '4-30');
    expect(dates['enkutatash'], '9-12');
    expect(dates['meskel'], '9-27');
    expect(dates['adwa'], '3-2');
  });

  test('Orthodox Easter for known years', () {
    for (final entry in {
      2023: '4-16',
      2024: '5-5',
      2025: '4-20',
      2026: '4-12',
      2027: '5-2',
    }.entries) {
      expect(_asMap(entry.key)['fasika'], entry.value, reason: '${entry.key}');
    }
  });

  test('results are sorted and out-of-range years throw', () {
    final dates = ethiopianHolidays(2026)
        .map((holiday) => holiday.date.month * 100 + holiday.date.day)
        .toList();
    expect(dates, [...dates]..sort());
    expect(() => ethiopianHolidays(1899), throwsRangeError);
    expect(() => ethiopianHolidays(2100), throwsRangeError);
  });
}

// Differential check: every supported year must match the TypeScript reference.
// Fixture generated from the TS build (see spec/holidays-fixtures.json).
void holidayFixtureTests() {
  test('all years 1900-2099 match the TypeScript reference', () {
    final fx = jsonDecode(File('../spec/holidays-fixtures.json').readAsStringSync())
        as Map<String, dynamic>;
    final years = fx['years'] as Map<String, dynamic>;
    for (final entry in years.entries) {
      final got = ethiopianHolidays(int.parse(entry.key))
          .map((h) => [h.id, h.nameAm, h.nameEn, h.date.year, h.date.month, h.date.day])
          .toList();
      expect(got, entry.value, reason: entry.key);
    }
  });
}
