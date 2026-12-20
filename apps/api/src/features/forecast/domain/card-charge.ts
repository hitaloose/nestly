import { Money } from '../../../shared/domain/money';
import { ForecastBill } from './forecast-sources';

// A purchase that paid a monthly entry is already counted by that entry.
export function cardChargeOf(bill: ForecastBill, paidPurchaseIds: ReadonlySet<string>): Money {
  const paid = bill.purchases.filter((purchase) => paidPurchaseIds.has(purchase.transactionId));
  return bill.total.subtract(Money.sum(paid.map((purchase) => purchase.amount)));
}
