import {
  defaultPaymentCandidateFilter,
  formatMoney,
  type PaymentCandidateFilter,
  type YearMonth,
} from '@nestly/shared';
import { formatDayAndMonth, formatDayMonthAndYear } from '../../../shared/lib/dates';

/** "01/11 a 31/01", with the years once the period goes past the months next to the bill. */
export function paymentPeriodLabel(
  { from, to }: PaymentCandidateFilter,
  billMonth: YearMonth,
): string {
  const nearby = defaultPaymentCandidateFilter(billMonth, 0);
  const isNearby = from >= nearby.from && to <= nearby.to;
  const format = isNearby ? formatDayAndMonth : formatDayMonthAndYear;
  return `${format(from)} a ${format(to)}`;
}

/** "R$ 84,00 a R$ 156,00", "a partir de R$ 84,00", "até R$ 156,00" or "qualquer valor". */
export function paymentAmountsLabel({ minCents, maxCents }: PaymentCandidateFilter): string {
  if (minCents !== null && maxCents !== null) {
    return `${formatMoney(minCents)} a ${formatMoney(maxCents)}`;
  }
  if (minCents !== null) {
    return `a partir de ${formatMoney(minCents)}`;
  }
  return maxCents === null ? 'qualquer valor' : `até ${formatMoney(maxCents)}`;
}
