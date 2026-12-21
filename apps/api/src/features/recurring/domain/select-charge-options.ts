import { toMerchantKey } from '../../../shared/domain/merchant-key';
import { CardPurchase, isSingleCharge } from './payment-purchase';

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
