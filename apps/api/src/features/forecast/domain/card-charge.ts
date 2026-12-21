import { Money } from '../../../shared/domain/money';
import { BillPurchaseCharge } from './forecast-sources';

export interface CardDeduction {
  total: Money;
  /** How many purchases it takes out. */
  count: number;
}

/** What is in the card bills but does not add to the month. */
export interface CardDeductions {
  /** Purchases that paid a monthly entry, already counted by that entry. */
  paidByRecurring: CardDeduction;
  /** Purchases the user ignored, which count nowhere. */
  ignored: CardDeduction;
}

export function cardDeductionsOf(
  purchases: readonly BillPurchaseCharge[],
  paidPurchaseIds: ReadonlySet<string>,
): CardDeductions {
  const counted = purchases.filter(({ ignored }) => !ignored);
  return {
    paidByRecurring: toDeduction(
      counted.filter(({ transactionId }) => paidPurchaseIds.has(transactionId)),
    ),
    ignored: toDeduction(purchases.filter(({ ignored }) => ignored)),
  };
}

function toDeduction(purchases: readonly BillPurchaseCharge[]): CardDeduction {
  return { total: Money.sum(purchases.map(({ amount }) => amount)), count: purchases.length };
}
