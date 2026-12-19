import { YearMonth } from '@nestly/shared';
import { DueDay } from './due-day';
import { InvalidDueDayError } from './recurring-errors';

describe('DueDay', () => {
  it.each([1, 15, 31])('accepts day %i', (day) => {
    expect(DueDay.create(day).value).toBe(day);
  });

  it.each([0, 32, 1.5])('rejects day %d', (day) => {
    expect(() => DueDay.create(day)).toThrow(InvalidDueDayError);
  });

  it('gives the due date inside the month', () => {
    expect(DueDay.create(5).dueDateIn(YearMonth.parse('2026-12'))).toBe('2026-12-05');
  });

  it('falls on the last day of a shorter month', () => {
    const day = DueDay.create(31);

    expect(day.dueDateIn(YearMonth.parse('2027-02'))).toBe('2027-02-28');
    expect(day.dueDateIn(YearMonth.parse('2028-02'))).toBe('2028-02-29');
    expect(day.dueDateIn(YearMonth.parse('2026-11'))).toBe('2026-11-30');
  });
});
