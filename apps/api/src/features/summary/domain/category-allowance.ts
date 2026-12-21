import { Money } from '../../../shared/domain/money';

const DAYS_PER_WEEK = 7;

/** How much can still be spent in a category until the end of the month. */
export interface Allowance {
  /** Negative once the category went over its limit. */
  available: Money;
  perWeek: Money;
  perDay: Money;
}

/** daysToSpend counts today and every day left in the month. */
export function allowanceOf(
  { limit, spent }: { limit: Money; spent: Money },
  daysToSpend: number,
): Allowance {
  const available = limit.subtract(spent);
  return {
    available,
    perWeek: shareOf(available, DAYS_PER_WEEK, daysToSpend),
    perDay: shareOf(available, 1, daysToSpend),
  };
}

// Rounded down: spending the share every day must never go over the limit.
function shareOf(available: Money, days: number, daysToSpend: number): Money {
  if (!available.isGreaterThan(Money.zero())) {
    return Money.zero();
  }
  const countedDays = Math.min(days, daysToSpend);
  return Money.fromCents(Math.floor((available.cents * countedDays) / daysToSpend));
}
