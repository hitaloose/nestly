import { YearMonth } from '@nestly/shared';
import { PaymentPurchase } from '../../domain/payment-purchase';

export const PAYMENT_PURCHASE_READER = Symbol('PaymentPurchaseReader');

/** A bank purchase as the bills screen shows it. */
export interface PaymentPurchaseDetails extends PaymentPurchase {
  displayName: string;
  institution: string;
}

export interface PaymentPurchaseReader {
  /** Unknown ids are left out. */
  findByIds(ids: readonly string[]): Promise<PaymentPurchaseDetails[]>;
  findInMonths(months: readonly YearMonth[]): Promise<PaymentPurchaseDetails[]>;
}
