import { Money } from '../../../shared/domain/money';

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
  return canPayBill(purchase) && !purchase.isInstallment;
}

/** Any money spent, whenever it was: the user knows better which purchase paid the bill. */
export function canPayBill(purchase: PaymentPurchase): boolean {
  return purchase.amount.isGreaterThan(Money.zero());
}
