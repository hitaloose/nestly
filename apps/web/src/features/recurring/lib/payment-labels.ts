import { formatMoney, type PaymentCandidateResponse } from '@nestly/shared';
import { formatDayAndMonth } from '../../../shared/lib/dates';

const SEPARATOR = ' · ';

/** "Nubank · 30/11": where and when the purchase was made. */
export function purchaseOriginLabel(purchase: PaymentCandidateResponse): string {
  return [purchase.institution, formatDayAndMonth(purchase.occurredOn)].join(SEPARATOR);
}

/** "Nubank · 30/11 · R$ 1.800,00". */
export function purchaseDetailsLabel(purchase: PaymentCandidateResponse): string {
  return [purchaseOriginLabel(purchase), formatMoney(purchase.amountCents)].join(SEPARATOR);
}
