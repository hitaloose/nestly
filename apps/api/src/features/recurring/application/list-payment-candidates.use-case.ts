import { Inject, Injectable } from '@nestjs/common';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { PaymentTarget, selectPaymentCandidates } from '../domain/select-payment-candidates';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import {
  PAYMENT_PURCHASE_READER,
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from './ports/payment-purchase.reader';

@Injectable()
export class ListPaymentCandidatesUseCase {
  constructor(
    private readonly entryLoader: EntryWithExpenseLoader,
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
  ) {}

  async execute(entryId: string): Promise<PaymentPurchaseDetails[]> {
    const { entry, expense } = await this.entryLoader.load(entryId);
    const unlinked = await this.findUnlinkedPurchasesAround(entry);
    return selectPaymentCandidates(paymentTargetOf(entry, expense), unlinked);
  }

  private async findUnlinkedPurchasesAround(
    entry: MonthlyEntry,
  ): Promise<PaymentPurchaseDetails[]> {
    const { month } = entry;
    const purchases = await this.purchases.findInMonths([month.previous(), month, month.next()]);
    const paidEntries = await this.entries.findByPaidTransactionIds(purchases.map(({ id }) => id));
    const linkedIds = new Set(paidEntries.map((paid) => paid.paidByTransactionId));
    return purchases.filter((purchase) => !linkedIds.has(purchase.id));
  }
}

function paymentTargetOf(entry: MonthlyEntry, expense: RecurringExpense): PaymentTarget {
  return {
    month: entry.month,
    expected: entry.expected,
    dueDate: expense.dueDay.dueDateIn(entry.month),
  };
}
