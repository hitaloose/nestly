import { Money } from '../../../shared/domain/money';
import { toMerchantKey } from '../../../shared/domain/merchant-key';
import { CardPurchase } from './payment-purchase';

/** The purchases that may show who charges an expense: the latest of each merchant, newest first. */
export function selectChargeOptions<Purchase extends CardPurchase>(
  purchases: readonly Purchase[],
): Purchase[] {
  const newestFirst = purchases
    .filter(isSingleCharge)
    .sort((first, second) => second.occurredOn.localeCompare(first.occurredOn));
  const latestByMerchant = new Map<string, Purchase>();
  for (const purchase of newestFirst) {
    const merchantKey = toMerchantKey(purchase.displayName);
    if (!latestByMerchant.has(merchantKey)) {
      latestByMerchant.set(merchantKey, purchase);
    }
  }
  return [...latestByMerchant.values()];
}

/** Money spent at once: a refund or an installment is never what a subscription charges. */
export function isSingleCharge(purchase: CardPurchase): boolean {
  return purchase.amount.isGreaterThan(Money.zero()) && !purchase.isInstallment;
}
