import { YearMonth } from '@nestly/shared';

// The sync reads the last 90 days, which reach up to three months back.
const EARLIER_MONTHS = 3;

/** The months whose card purchases the sync still updates, oldest first. */
export function chargeMonthsUntil(currentMonth: YearMonth): YearMonth[] {
  return Array.from({ length: EARLIER_MONTHS + 1 }, (_, index) =>
    currentMonth.plusMonths(index - EARLIER_MONTHS),
  );
}
