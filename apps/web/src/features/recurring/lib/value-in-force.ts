import { YearMonth, type RecurringExpenseResponse } from '@nestly/shared';

/** The amount of the value version that applies to the month. */
export function valueInForceAt(expense: RecurringExpenseResponse, month: YearMonth): number {
  const inForce = expense.valueVersions.filter(
    (version) => !YearMonth.parse(version.effectiveFrom).isAfter(month),
  );
  return (inForce.at(-1) ?? expense.valueVersions[0])?.amountCents ?? expense.currentAmountCents;
}
