import { Inject, Injectable } from '@nestjs/common';
import { MonthlyEntry } from '../domain/monthly-entry';
import { PurchaseAlreadyPaysAnotherBillError } from '../domain/recurring-errors';
import { findPaymentPurchaseOrFail } from './find-payment-purchase-or-fail';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import {
  PAYMENT_PURCHASE_READER,
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from './ports/payment-purchase.reader';

/** Finds the purchase to link to an entry, refusing one that already pays another bill. */
@Injectable()
export class LinkablePurchaseFinder {
  constructor(
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
  ) {}

  async find(entry: MonthlyEntry, transactionId: string): Promise<PaymentPurchaseDetails> {
    const purchase = await findPaymentPurchaseOrFail(this.purchases, transactionId);
    await this.ensurePaysNoOtherBill(entry, purchase);
    return purchase;
  }

  private async ensurePaysNoOtherBill(
    entry: MonthlyEntry,
    purchase: PaymentPurchaseDetails,
  ): Promise<void> {
    const paidEntries = await this.entries.findByPaidTransactionIds([purchase.id]);
    if (paidEntries.some((paid) => paid.id !== entry.id)) {
      throw new PurchaseAlreadyPaysAnotherBillError(purchase.id);
    }
  }
}
