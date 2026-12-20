import { PAYMENT_CANDIDATE_LIMIT, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { canPayBillOf, PaymentPurchase } from './payment-purchase';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/** The bill a purchase may pay: its month, what it is expected to cost and when it is due. */
export interface PaymentTarget {
  month: YearMonth;
  expected: Money;
  /** YYYY-MM-DD */
  dueDate: string;
}

/** The purchases most likely to have paid the bill: closest amount first, then closest date. */
export function selectPaymentCandidates<Purchase extends PaymentPurchase>(
  target: PaymentTarget,
  purchases: readonly Purchase[],
): Purchase[] {
  return purchases
    .filter((purchase) => canPayBillOf(purchase, target.month))
    .sort((first, second) => compareLikelihood(target, first, second))
    .slice(0, PAYMENT_CANDIDATE_LIMIT);
}

function compareLikelihood(
  target: PaymentTarget,
  first: PaymentPurchase,
  second: PaymentPurchase,
): number {
  return (
    amountDistance(target, first) - amountDistance(target, second) ||
    daysFromDueDate(target, first) - daysFromDueDate(target, second)
  );
}

function amountDistance(target: PaymentTarget, purchase: PaymentPurchase): number {
  return Math.abs(purchase.amount.cents - target.expected.cents);
}

function daysFromDueDate(target: PaymentTarget, purchase: PaymentPurchase): number {
  const distance = Date.parse(purchase.occurredOn) - Date.parse(target.dueDate);
  return Math.abs(distance) / MILLISECONDS_PER_DAY;
}
