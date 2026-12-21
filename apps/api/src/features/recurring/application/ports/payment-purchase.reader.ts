import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { CardPurchase } from '../../domain/payment-purchase';

export const PAYMENT_PURCHASE_READER = Symbol('PaymentPurchaseReader');

/** A bank purchase as the bills screen shows it. */
export interface PaymentPurchaseDetails extends CardPurchase {
  institution: string;
}

export interface PaymentPurchaseReader {
  /** Unknown ids are left out. */
  findByIds(ids: readonly string[]): Promise<PaymentPurchaseDetails[]>;
  findInMonths(months: readonly YearMonth[]): Promise<PaymentPurchaseDetails[]>;
  /** Both ends of the period are included. */
  findInPeriod(from: CalendarDate, to: CalendarDate): Promise<PaymentPurchaseDetails[]>;
}
