import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { DueDay } from './due-day';
import { expectedAmountFor } from './expected-amount-for';
import { MonthlyEntry } from './monthly-entry';
import { RecurringExpense } from './recurring-expense';
import { RecurringName } from './recurring-name';

const month = (value: string) => YearMonth.parse(value);

function buildExpense(kind: 'fixed' | 'estimated'): RecurringExpense {
  return RecurringExpense.create({
    id: kind,
    name: RecurringName.create(kind),
    kind,
    categoryId: 'home',
    dueDay: DueDay.create(5),
    startMonth: month('2026-01'),
    endMonth: null,
    amount: Money.fromCents(10000),
  });
}

function settled(monthValue: string, actualCents: number): MonthlyEntry {
  const entry = MonthlyEntry.create({
    id: monthValue,
    recurringExpenseId: 'estimated',
    month: month(monthValue),
    expected: Money.fromCents(10000),
  });
  entry.settle(Money.fromCents(actualCents));
  return entry;
}

describe('expectedAmountFor', () => {
  it('uses the value version in force for a fixed expense', () => {
    const rent = buildExpense('fixed');
    rent.adjustValue(Money.fromCents(12000), month('2027-01'), month('2026-12'));

    expect(expectedAmountFor(rent, month('2026-12'), []).cents).toBe(10000);
    expect(expectedAmountFor(rent, month('2027-01'), []).cents).toBe(12000);
  });

  it('ignores settled history for a fixed expense', () => {
    const rent = buildExpense('fixed');

    expect(expectedAmountFor(rent, month('2026-12'), [settled('2026-11', 99999)]).cents).toBe(
      10000,
    );
  });

  it('uses the average of settled months for an estimated expense', () => {
    const energy = buildExpense('estimated');
    const history = [settled('2026-10', 20000), settled('2026-11', 30000)];

    expect(expectedAmountFor(energy, month('2026-12'), history).cents).toBe(25000);
  });

  it('falls back to the initial value for an estimated expense without history', () => {
    expect(expectedAmountFor(buildExpense('estimated'), month('2026-12'), []).cents).toBe(10000);
  });
});
