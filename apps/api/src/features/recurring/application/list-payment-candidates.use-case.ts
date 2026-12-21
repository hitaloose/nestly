import { Injectable } from '@nestjs/common';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { PaymentTarget, selectPaymentCandidates } from '../domain/select-payment-candidates';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { PaymentPurchaseDetails } from './ports/payment-purchase.reader';
import { UnlinkedPurchasesFinder } from './unlinked-purchases-finder';

@Injectable()
export class ListPaymentCandidatesUseCase {
  constructor(
    private readonly entryLoader: EntryWithExpenseLoader,
    private readonly unlinkedPurchases: UnlinkedPurchasesFinder,
  ) {}

  async execute(entryId: string): Promise<PaymentPurchaseDetails[]> {
    const { entry, expense } = await this.entryLoader.load(entryId);
    const unlinked = await this.unlinkedPurchases.findAround([entry.month]);
    return selectPaymentCandidates(paymentTargetOf(entry, expense), unlinked);
  }
}

function paymentTargetOf(entry: MonthlyEntry, expense: RecurringExpense): PaymentTarget {
  return {
    month: entry.month,
    expected: entry.expected,
    dueDate: expense.dueDay.dueDateIn(entry.month),
  };
}
