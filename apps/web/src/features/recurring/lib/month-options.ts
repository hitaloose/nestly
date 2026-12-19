import { YearMonth, type RecurringExpenseResponse } from '@nestly/shared';

const MONTHS_IN_YEAR = 12;
const END_MONTH_CHOICES = 36;
const ADJUSTMENT_MONTH_CHOICES = 24;

/** From a year before to a year after the current month, so a past bill can be registered too. */
export function startMonthOptions(currentMonth: YearMonth): YearMonth[] {
  return monthsFrom(currentMonth.plusMonths(-MONTHS_IN_YEAR), 2 * MONTHS_IN_YEAR + 1);
}

export function endMonthOptions(startMonth: YearMonth): YearMonth[] {
  return monthsFrom(startMonth, END_MONTH_CHOICES);
}

/** Months an adjustment may start in: after this month, after the latest value and until the end. */
export function adjustmentMonthOptions(
  expense: RecurringExpenseResponse,
  currentMonth: YearMonth,
): YearMonth[] {
  const latest = expense.valueVersions.at(-1);
  const latestStart = latest ? YearMonth.parse(latest.effectiveFrom) : currentMonth;
  const first = (latestStart.isAfter(currentMonth) ? latestStart : currentMonth).next();
  const endMonth = expense.endMonth ? YearMonth.parse(expense.endMonth) : null;
  return monthsFrom(first, ADJUSTMENT_MONTH_CHOICES).filter(
    (month) => endMonth === null || !month.isAfter(endMonth),
  );
}

function monthsFrom(first: YearMonth, count: number): YearMonth[] {
  return Array.from({ length: count }, (_, index) => first.plusMonths(index));
}
