import { PAYMENT_CANDIDATE_LIMIT } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { PaymentFilter } from './payment-filter';
import { canPayBill, PaymentPurchase } from './payment-purchase';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/** What the bill is expected to cost, when it is due and where to look for its payment. */
export interface PaymentSearch {
  filter: PaymentFilter;
  expected: Money;
  /** YYYY-MM-DD */
  dueDate: string;
}

/** The purchases most likely to have paid the bill: closest amount first, then closest date. */
export function selectPaymentCandidates<Purchase extends PaymentPurchase>(
  search: PaymentSearch,
  purchases: readonly Purchase[],
): Purchase[] {
  return purchases
    .filter((purchase) => canPayBill(purchase) && search.filter.accepts(purchase))
    .sort((first, second) => compareLikelihood(search, first, second))
    .slice(0, PAYMENT_CANDIDATE_LIMIT);
}

function compareLikelihood(
  search: PaymentSearch,
  first: PaymentPurchase,
  second: PaymentPurchase,
): number {
  return (
    amountDistance(search, first) - amountDistance(search, second) ||
    daysFromDueDate(search, first) - daysFromDueDate(search, second)
  );
}

function amountDistance(search: PaymentSearch, purchase: PaymentPurchase): number {
  return Math.abs(purchase.amount.cents - search.expected.cents);
}

function daysFromDueDate(search: PaymentSearch, purchase: PaymentPurchase): number {
  const distance = Date.parse(purchase.occurredOn) - Date.parse(search.dueDate);
  return Math.abs(distance) / MILLISECONDS_PER_DAY;
}
