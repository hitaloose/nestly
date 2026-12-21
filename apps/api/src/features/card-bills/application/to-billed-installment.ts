import { YearMonth } from '@nestly/shared';
import { BilledInstallment } from '../domain/installment-plan';
import { CardPurchase } from './ports/card-purchase.reader';

/** The purchase as an installment of a bill month; null when it was not split. */
export function toBilledInstallment(
  purchase: CardPurchase,
  billMonth: YearMonth,
): BilledInstallment | null {
  if (!purchase.installment) {
    return null;
  }
  return {
    transactionId: purchase.id,
    accountId: purchase.accountId,
    merchantKey: purchase.merchantKey,
    displayName: purchase.displayName,
    number: purchase.installment.number,
    total: purchase.installment.total,
    amount: purchase.amount,
    billMonth,
    purchasedOn: purchase.installment.purchasedOn,
  };
}
