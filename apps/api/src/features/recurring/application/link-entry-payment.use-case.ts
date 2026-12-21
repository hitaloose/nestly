import { Injectable } from '@nestjs/common';
import { EntryPaymentRecorder } from './entry-payment-recorder';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { LinkablePurchaseFinder } from './linkable-purchase-finder';

export interface LinkEntryPaymentInput {
  entryId: string;
  transactionId: string;
}

/** Links the purchase that paid a bill, settling the bill if it was still open. */
@Injectable()
export class LinkEntryPaymentUseCase {
  constructor(
    private readonly entryLoader: EntryWithExpenseLoader,
    private readonly purchaseFinder: LinkablePurchaseFinder,
    private readonly paymentRecorder: EntryPaymentRecorder,
  ) {}

  async execute(input: LinkEntryPaymentInput): Promise<void> {
    const loaded = await this.entryLoader.load(input.entryId);
    const purchase = await this.purchaseFinder.find(loaded.entry, input.transactionId);
    await this.paymentRecorder.record(loaded, purchase);
  }
}
