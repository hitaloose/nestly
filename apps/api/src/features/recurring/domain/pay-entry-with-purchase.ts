import { RecurringKind } from '@nestly/shared';
import { MonthlyEntry } from './monthly-entry';
import { canPayBillOf, PaymentPurchase } from './payment-purchase';
import { PaymentPurchaseNotEligibleError } from './recurring-errors';

/** A fixed bill keeps its expected amount; an estimated one takes the amount actually paid. */
export function payEntryWithPurchase(
  entry: MonthlyEntry,
  kind: RecurringKind,
  purchase: PaymentPurchase,
): void {
  if (!canPayBillOf(purchase, entry.month)) {
    throw new PaymentPurchaseNotEligibleError(purchase.id, entry.month.toString());
  }
  settleWithPurchase(entry, kind, purchase);
  entry.linkPayment(purchase.id);
}

function settleWithPurchase(
  entry: MonthlyEntry,
  kind: RecurringKind,
  purchase: PaymentPurchase,
): void {
  if (kind === 'fixed') {
    entry.settleAsExpected();
    return;
  }
  entry.settle(purchase.amount);
}
