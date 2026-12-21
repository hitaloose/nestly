import { PaymentCandidateFilter } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { PaymentPurchase } from './payment-purchase';
import { InvalidPaymentFilterError } from './recurring-errors';

interface AmountRange {
  min: number;
  max: number;
}

/** The period and the amounts in which to look for the purchase that paid a bill. */
export class PaymentFilter {
  private constructor(
    readonly from: CalendarDate,
    readonly to: CalendarDate,
    private readonly amounts: AmountRange,
  ) {}

  static of({ from, to, minCents, maxCents }: PaymentCandidateFilter): PaymentFilter {
    const filter = new PaymentFilter(CalendarDate.parse(from), CalendarDate.parse(to), {
      min: minCents ?? -Infinity,
      max: maxCents ?? Infinity,
    });
    if (filter.isInverted()) {
      throw new InvalidPaymentFilterError();
    }
    return filter;
  }

  accepts(purchase: PaymentPurchase): boolean {
    return this.includesDayOf(purchase) && this.includesAmountOf(purchase);
  }

  private isInverted(): boolean {
    return this.to.isBefore(this.from) || this.amounts.max < this.amounts.min;
  }

  private includesDayOf({ occurredOn }: PaymentPurchase): boolean {
    const day = CalendarDate.parse(occurredOn);
    return !day.isBefore(this.from) && !this.to.isBefore(day);
  }

  private includesAmountOf({ amount }: PaymentPurchase): boolean {
    return amount.cents >= this.amounts.min && amount.cents <= this.amounts.max;
  }
}
