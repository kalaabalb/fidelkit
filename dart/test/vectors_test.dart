import 'dart:convert';
import 'dart:io';
import 'package:test/test.dart';
import 'package:fidelkit/fidelkit.dart';

void main() {
  final vectors = jsonDecode(File('../spec/vectors.json').readAsStringSync())
      as Map<String, dynamic>;
  test('all Ge’ez numeral vectors', () {
    for (final row in vectors['geezNumerals'] as List) {
      final n = row[0] as int, text = row[1] as String;
      expect(toGeezNumber(n), text, reason: '$n');
      expect(fromGeezNumber(text), n, reason: text);
      expect(isGeezNumber(text), isTrue);
    }
  });
  test('all number word vectors', () {
    for (final row in vectors['numberWords'] as List)
      expect(numberToAmharicWords(row[0] as int), row[1]);
  });
  test('all calendar anchors in both directions', () {
    for (final row in vectors['calendarAnchors'] as List) {
      final e = row['ethiopian'] as List, g = row['gregorian'] as List;
      expect(ethiopianToGregorian(e[0], e[1], e[2]),
          (year: g[0], month: g[1], day: g[2]),
          reason: row['note']);
      expect(gregorianToEthiopian(g[0], g[1], g[2]),
          (year: e[0], month: e[1], day: e[2]),
          reason: row['note']);
    }
  });
  test('all leap year vectors', () {
    for (final y in vectors['leapYears']['ethiopianLeap'] as List)
      expect(isEthiopianLeapYear(y as int), isTrue);
    for (final y in vectors['leapYears']['ethiopianCommon'] as List)
      expect(isEthiopianLeapYear(y as int), isFalse);
  });
  test('all normalization vectors', () {
    for (final row in vectors['normalize'] as List)
      expect(normalizeAmharic(row['in']), row['out'],
          reason: row['note'] as String?);
  });
  test('all transliteration vectors', () {
    for (final row in vectors['transliteration'] as List) {
      expect(fidelToLatin(row['fidel']), row['latin'],
          reason: row['note'] as String?);
      expect(latinToFidel(row['latin']), row['fidel'],
          reason: row['note'] as String?);
    }
  });
  test('transliteration round trips', () {
    for (final latin in ['ሰላም', 'መልካም ነው', 'ሀሁሂሃሄህሆ']) {
      final fidel = latinToFidel(fidelToLatin(latin));
      expect(fidel, latin);
    }
    expect(latinToFidel('salām!'), isNotEmpty);
  });
  test('differential fixtures generated from the TypeScript reference', () {
    final fx =
        jsonDecode(File('../spec/translit-fixtures.json').readAsStringSync())
            as Map<String, dynamic>;
    for (final row in fx['rows'] as List) {
      final fidel = row[0] as String, latin = row[1] as String;
      expect(fidelToLatin(fidel, homophones: false), latin, reason: fidel);
      expect(latinToFidel(latin), row[2], reason: latin);
    }
  });
}
