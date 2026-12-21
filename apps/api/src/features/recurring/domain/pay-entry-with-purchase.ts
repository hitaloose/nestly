import { MonthlyEntry } from './monthly-entry';
import { canPayBill, PaymentPurchase } from './payment-purchase';
import { RecurringExpense } from './recurring-expense';
import { PaymentPurchaseNotEligibleError } from './recurring-errors';

/**
 * A fixed bill keeps its expected amount; an estimated one, or any charged to a card, takes the
 * amount actually paid.
 */
export function payEntryWithPurchase(
  entry: MonthlyEntry,
  expense: RecurringExpense,
  purchase: PaymentPurchase,
): void {
  if (!canPayBill(purchase)) {
    throw new PaymentPurchaseNotEligibleError(purchase.id);
  }
  settleWithPurchase(entry, expense, purchase);
  entry.linkPayment(purchase.id);
}

function settleWithPurchase(
  entry: MonthlyEntry,
  expense: RecurringExpense,
  purchase: PaymentPurchase,
): void {
  if (expense.kind === 'fixed' && expense.cardCharge === null) {
    entry.settleAsExpected();
    return;
  }
  entry.settle(purchase.amount);
}
