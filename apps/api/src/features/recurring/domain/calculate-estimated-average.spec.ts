import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { calculateEstimatedAverage } from './calculate-estimated-average';
import { MonthlyEntry } from './monthly-entry';

const INITIAL = Money.fromCents(23000);

function settledEntry(month: string, actualCents: number): MonthlyEntry {
  const entry = openEntry(month);
  entry.settle(Money.fromCents(actualCents));
  return entry;
}

function openEntry(month: string): MonthlyEntry {
  return MonthlyEntry.create({
    id: month,
    recurringExpenseId: 'energy',
    month: YearMonth.parse(month),
    expected: INITIAL,
  });
}

const average = (entries: MonthlyEntry[], month: string) =>
  calculateEstimatedAverage({ entries, month: YearMonth.parse(month), initial: INITIAL }).cents;

describe('calculateEstimatedAverage', () => {
  it('uses the initial value when no month was settled yet', () => {
    expect(average([openEntry('2026-11')], '2026-12')).toBe(23000);
  });

  it('averages the settled months before the given month', () => {
    const entries = [settledEntry('2026-10', 21400), settledEntry('2026-11', 25100)];

    expect(average(entries, '2026-12')).toBe(23250);
  });

  it('ignores open entries, the month itself and later months', () => {
    const entries = [
      settledEntry('2026-10', 20000),
      openEntry('2026-11'),
      settledEntry('2026-12', 90000),
      settledEntry('2027-01', 90000),
    ];

    expect(average(entries, '2026-12')).toBe(20000);
  });

  it('uses only the 6 most recent settled months', () => {
    const entries = [
      settledEntry('2026-05', 100000),
      settledEntry('2026-06', 10000),
      settledEntry('2026-07', 10000),
      settledEntry('2026-08', 10000),
      settledEntry('2026-09', 10000),
      settledEntry('2026-10', 10000),
      settledEntry('2026-11', 10000),
    ];

    expect(average(entries, '2026-12')).toBe(10000);
  });

  it('rounds half a cent up', () => {
    const entries = [settledEntry('2026-10', 100), settledEntry('2026-11', 101)];

    expect(average(entries, '2026-12')).toBe(101);
  });
});
