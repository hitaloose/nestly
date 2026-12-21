import { Injectable } from '@nestjs/common';
import { PaymentCandidateFilter } from '@nestly/shared';
import { PaymentFilter } from '../domain/payment-filter';
import { selectPaymentCandidates } from '../domain/select-payment-candidates';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { PaymentPurchaseDetails } from './ports/payment-purchase.reader';
import { UnlinkedPurchasesFinder } from './unlinked-purchases-finder';

@Injectable()
export class ListPaymentCandidatesUseCase {
  constructor(
    private readonly entryLoader: EntryWithExpenseLoader,
    private readonly unlinkedPurchases: UnlinkedPurchasesFinder,
  ) {}

  async execute(
    entryId: string,
    wanted: PaymentCandidateFilter,
  ): Promise<PaymentPurchaseDetails[]> {
    const filter = PaymentFilter.of(wanted);
    const { entry, expense } = await this.entryLoader.load(entryId);
    const unlinked = await this.unlinkedPurchases.findInPeriod(filter.from, filter.to);
    const search = {
      filter,
      expected: entry.expected,
      dueDate: expense.dueDay.dueDateIn(entry.month),
    };
    return selectPaymentCandidates(search, unlinked);
  }
}
