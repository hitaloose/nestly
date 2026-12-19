import { ESTIMATED_AVERAGE_MONTHS, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { MonthlyEntry } from './monthly-entry';

export interface EstimatedAverageInput {
  entries: readonly MonthlyEntry[];
  month: YearMonth;
  /** Used while no earlier month has been settled. */
  initial: Money;
}

export function calculateEstimatedAverage(input: EstimatedAverageInput): Money {
  const actuals = latestSettledActualsBefore(input.entries, input.month);
  if (actuals.length === 0) {
    return input.initial;
  }
  return Money.fromCents(Math.round(Money.sum(actuals).cents / actuals.length));
}

function latestSettledActualsBefore(entries: readonly MonthlyEntry[], month: YearMonth): Money[] {
  return entries
    .filter((entry) => entry.month.isBefore(month))
    .flatMap((entry) => (entry.actual ? [{ month: entry.month, actual: entry.actual }] : []))
    .sort((first, second) => second.month.compareTo(first.month))
    .slice(0, ESTIMATED_AVERAGE_MONTHS)
    .map((settled) => settled.actual);
}
