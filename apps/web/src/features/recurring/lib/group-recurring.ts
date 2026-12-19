import { YearMonth, type RecurringExpenseResponse } from '@nestly/shared';

export interface RecurringGroups {
  fixed: RecurringExpenseResponse[];
  estimated: RecurringExpenseResponse[];
  /** Expenses whose last month already passed. */
  ended: RecurringExpenseResponse[];
}

export function groupRecurringExpenses(
  expenses: readonly RecurringExpenseResponse[],
  currentMonth: YearMonth,
): RecurringGroups {
  const ended = expenses.filter((expense) => hasEnded(expense, currentMonth));
  const running = expenses.filter((expense) => !hasEnded(expense, currentMonth));
  return {
    fixed: running.filter((expense) => expense.kind === 'fixed'),
    estimated: running.filter((expense) => expense.kind === 'estimated'),
    ended,
  };
}

function hasEnded(expense: RecurringExpenseResponse, currentMonth: YearMonth): boolean {
  return expense.endMonth !== null && YearMonth.parse(expense.endMonth).isBefore(currentMonth);
}
