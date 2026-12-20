import { Money } from '../../../shared/domain/money';
import { CardBill } from './card-bill';

/**
 * The bank's total once it closed the bill; until then, what the app knows will be in it.
 * Finance charges are never added: Pluggy already sends them as transactions.
 */
export function cardBillTotal(
  bill: CardBill | null,
  purchases: readonly Money[],
  projectedInstallments: readonly Money[],
): Money {
  if (bill?.total) {
    return bill.total;
  }
  return Money.sum([...purchases, ...projectedInstallments]);
}
