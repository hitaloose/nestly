import { InvalidYearMonthError, YearMonth } from './year-month';

describe('YearMonth', () => {
  describe('parse', () => {
    it('parses a "YYYY-MM" string', () => {
      const month = YearMonth.parse('2026-12');

      expect(month.year).toBe(2026);
      expect(month.month).toBe(12);
    });

    it.each(['2026-13', '2026-00', '2026-1', '26-01', '2026/01', ''])(
      'rejects the invalid value "%s"',
      (value) => {
        expect(() => YearMonth.parse(value)).toThrow(InvalidYearMonthError);
      },
    );
  });

  describe('of', () => {
    it('rejects a month outside 1..12', () => {
      expect(() => YearMonth.of(2026, 13)).toThrow(InvalidYearMonthError);
    });

    it('rejects a non integer year', () => {
      expect(() => YearMonth.of(2026.5, 1)).toThrow(InvalidYearMonthError);
    });
  });

  describe('fromDate', () => {
    it('uses the month in the given time zone, not in UTC', () => {
      const lateNightOnDecember31InSaoPaulo = new Date('2027-01-01T02:30:00Z');

      const month = YearMonth.fromDate(lateNightOnDecember31InSaoPaulo, 'America/Sao_Paulo');

      expect(month.toString()).toBe('2026-12');
    });
  });

  it('formats as a zero padded "YYYY-MM" string', () => {
    expect(YearMonth.of(2027, 3).toString()).toBe('2027-03');
  });

  it('moves to the next month across the year boundary', () => {
    expect(YearMonth.parse('2026-12').next().toString()).toBe('2027-01');
  });

  it('moves to the previous month across the year boundary', () => {
    expect(YearMonth.parse('2027-01').previous().toString()).toBe('2026-12');
  });

  it('adds a positive or negative number of months', () => {
    expect(YearMonth.parse('2026-11').plusMonths(14).toString()).toBe('2028-01');
    expect(YearMonth.parse('2026-02').plusMonths(-3).toString()).toBe('2025-11');
  });

  it('compares chronologically', () => {
    const november = YearMonth.parse('2026-11');
    const december = YearMonth.parse('2026-12');

    expect(november.isBefore(december)).toBe(true);
    expect(december.isAfter(november)).toBe(true);
    expect(november.equals(YearMonth.parse('2026-11'))).toBe(true);
    expect(november.compareTo(december)).toBeLessThan(0);
  });
});
