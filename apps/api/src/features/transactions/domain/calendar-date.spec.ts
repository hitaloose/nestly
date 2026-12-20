import { YearMonth } from '@nestly/shared';
import { CalendarDate } from './calendar-date';
import { InvalidCalendarDateError } from './transaction-errors';

describe('CalendarDate', () => {
  it('keeps the date as YYYY-MM-DD', () => {
    expect(CalendarDate.parse('2026-12-17').value).toBe('2026-12-17');
  });

  it('tells its year and month', () => {
    expect(CalendarDate.parse('2026-12-17').yearMonth.equals(YearMonth.parse('2026-12'))).toBe(
      true,
    );
  });

  it.each(['2026-13-01', '2026-02-30', '17/12/2026', '2026-12-1', ''])('rejects "%s"', (raw) => {
    expect(() => CalendarDate.parse(raw)).toThrow(InvalidCalendarDateError);
  });

  it('converts an instant to the local date in the given time zone', () => {
    const lateNightInSaoPaulo = new Date('2026-12-18T02:30:00Z');

    expect(CalendarDate.fromInstant(lateNightInSaoPaulo, 'America/Sao_Paulo').value).toBe(
      '2026-12-17',
    );
  });

  it.each([
    ['2026-12-19', '2026-12-18'],
    ['2026-12-01', '2026-11-30'],
    ['2027-01-01', '2026-12-31'],
    ['2028-03-01', '2028-02-29'],
  ])('tells the day before %s', (raw, expected) => {
    expect(CalendarDate.parse(raw).previousDay().value).toBe(expected);
  });

  it.each([
    ['2026-12-17', 14],
    ['2026-12-31', 0],
    ['2026-12-01', 30],
    ['2027-02-27', 1],
  ])('counts the days left in the month after %s', (raw, expected) => {
    expect(CalendarDate.parse(raw).daysLeftInMonth()).toBe(expected);
  });
});
