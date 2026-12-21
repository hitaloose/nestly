import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';

const YEAR_MONTH_LENGTH = 'YYYY-MM'.length;

/** What recurring needs to know about a bank purchase that may pay a monthly entry. */
export interface PaymentPurchase {
  id: string;
  amount: Money;
  /** YYYY-MM-DD */
  occurredOn: string;
}

/** A purchase with what is needed to recognize who made the charge, and where. */
export interface CardPurchase extends PaymentPurchase {
  displayName: string;
  accountId: string;
  isInstallment: boolean;
}

/** Money spent at once: a refund or an installment is never what a subscription charges. */
export function isSingleCharge(purchase: CardPurchase): boolean {
  return purchase.amount.isGreaterThan(Money.zero()) && !purchase.isInstallment;
}

// A bill is often paid a few days early or late, so the months around it count too.
export function canPayBillOf(purchase: PaymentPurchase, month: YearMonth): boolean {
  return purchase.amount.isGreaterThan(Money.zero()) && isNextTo(monthOf(purchase), month);
}

function monthOf(purchase: PaymentPurchase): YearMonth {
  return YearMonth.parse(purchase.occurredOn.slice(0, YEAR_MONTH_LENGTH));
}

function isNextTo(purchaseMonth: YearMonth, billMonth: YearMonth): boolean {
  return !purchaseMonth.isBefore(billMonth.previous()) && !purchaseMonth.isAfter(billMonth.next());
}
