import { YearMonth } from '@nestly/shared';

export function forecastMonthsAfter(current: YearMonth, count: number): YearMonth[] {
  return Array.from({ length: count }, (_, index) => current.plusMonths(index + 1));
}
