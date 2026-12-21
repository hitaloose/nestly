import { Money } from '../../../shared/domain/money';
import { ForecastBill } from './forecast-sources';

// A purchase that paid a monthly entry is already counted by that entry; an ignored one counts nowhere.
export function cardChargeOf(bill: ForecastBill, paidPurchaseIds: ReadonlySet<string>): Money {
  const uncounted = bill.purchases.filter(
    (purchase) => purchase.ignored || paidPurchaseIds.has(purchase.transactionId),
  );
  return bill.total.subtract(Money.sum(uncounted.map((purchase) => purchase.amount)));
}
