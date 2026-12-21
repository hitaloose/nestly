import { CalendarDate } from '../../../shared/domain/calendar-date';

/** A payment the bank lists on a card bill. */
export interface CardBillPayment {
  amountCents: number;
  paidOn: CalendarDate;
}

/** A checking debit, its amount positive. */
export interface CheckingDebit {
  amountCents: number;
  occurredOn: CalendarDate;
}

// The bill lists the payment on the day it was made, which the account may post a day or two apart.
const MAX_DAYS_APART = 2;

/**
 * Recognizes the checking debits that paid a card bill: they are already counted in the card's
 * purchases, so they must not count again. Each payment explains a single debit.
 */
export class BillPaymentMatcher {
  private readonly unclaimed: CardBillPayment[];

  constructor(payments: readonly CardBillPayment[]) {
    this.unclaimed = [...payments];
  }

  claim(debit: CheckingDebit): boolean {
    const index = this.unclaimed.findIndex((payment) => paid(payment, debit));
    if (index === -1) {
      return false;
    }
    this.unclaimed.splice(index, 1);
    return true;
  }
}

function paid(payment: CardBillPayment, debit: CheckingDebit): boolean {
  return (
    payment.amountCents === debit.amountCents &&
    payment.paidOn.daysApartFrom(debit.occurredOn) <= MAX_DAYS_APART
  );
}
