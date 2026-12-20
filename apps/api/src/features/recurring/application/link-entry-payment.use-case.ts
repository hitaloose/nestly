import { Inject, Injectable } from '@nestjs/common';
import { payEntryWithPurchase } from '../domain/pay-entry-with-purchase';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { LinkablePurchaseFinder } from './linkable-purchase-finder';
import { MONTHLY_ENTRY_WRITER, MonthlyEntryWriter } from './ports/monthly-entry.writer';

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
    @Inject(MONTHLY_ENTRY_WRITER) private readonly writer: MonthlyEntryWriter,
  ) {}

  async execute(input: LinkEntryPaymentInput): Promise<void> {
    const { entry, expense } = await this.entryLoader.load(input.entryId);
    const purchase = await this.purchaseFinder.find(entry, input.transactionId);
    payEntryWithPurchase(entry, expense.kind, purchase);
    await this.writer.save(entry);
  }
}
