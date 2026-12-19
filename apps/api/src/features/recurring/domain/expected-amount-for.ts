import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { calculateEstimatedAverage } from './calculate-estimated-average';
import { MonthlyEntry } from './monthly-entry';
import { RecurringExpense } from './recurring-expense';

/** The amount a month of this expense is expected to cost, given its earlier entries. */
export function expectedAmountFor(
  expense: RecurringExpense,
  month: YearMonth,
  history: readonly MonthlyEntry[],
): Money {
  if (expense.kind === 'fixed') {
    return expense.valueVersionFor(month).amount;
  }
  return calculateEstimatedAverage({ entries: history, month, initial: expense.initialAmount });
}
