import { Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { ListBillPaymentsUseCase } from '../../recurring/application/list-bill-payments.use-case';
import {
  ListMonthlyEntriesUseCase,
  MonthlyBill,
} from '../../recurring/application/list-monthly-entries.use-case';
import {
  ListMonthTransactionsUseCase,
  MonthTransactionItem,
} from '../../transactions/application/list-month-transactions.use-case';
import { SpendingItem } from '../domain/sum-spending-by-category';

/** Everything that counts as spending in a month, each thing once. */
export interface MonthSpendingSources {
  /** Newest first. */
  purchases: MonthTransactionItem[];
  /** By due date. */
  bills: MonthlyBill[];
}

/** Purchases and recurring entries of a month, as they weigh in the budget. */
@Injectable()
export class MonthSpendingCollector {
  constructor(
    private readonly listMonthTransactions: ListMonthTransactionsUseCase,
    private readonly listBillPayments: ListBillPaymentsUseCase,
    private readonly listMonthlyEntries: ListMonthlyEntriesUseCase,
  ) {}

  async collect(month: YearMonth): Promise<SpendingItem[]> {
    return toSpendingItems(await this.findSources(month));
  }

  async findSources(month: YearMonth): Promise<MonthSpendingSources> {
    const purchases = await this.findPurchasesThatPaidNoBill(month);
    const { bills } = await this.listMonthlyEntries.execute(month);
    return { purchases, bills };
  }

  // A purchase that paid a bill is counted through the bill, so counting it too would double it.
  private async findPurchasesThatPaidNoBill(month: YearMonth): Promise<MonthTransactionItem[]> {
    const { items } = await this.listMonthTransactions.execute(month);
    const counted = items.filter((item) => !item.transaction.ignored);
    const payments = await this.listBillPayments.execute(
      counted.map((item) => item.transaction.id),
    );
    const paidIds = new Set(payments.map((payment) => payment.transactionId));
    return counted.filter((item) => !paidIds.has(item.transaction.id));
  }
}

export function toSpendingItems({ purchases, bills }: MonthSpendingSources): SpendingItem[] {
  return [
    ...purchases.map(({ transaction }) => ({
      categoryId: transaction.categoryId,
      amount: transaction.facts.amount,
    })),
    ...bills.map((bill) => ({
      categoryId: bill.expense.categoryId,
      amount: bill.entry.amountToCount,
    })),
  ];
}
