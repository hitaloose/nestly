import { Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { ListBillPaymentsUseCase } from '../../recurring/application/list-bill-payments.use-case';
import { ListMonthlyEntriesUseCase } from '../../recurring/application/list-monthly-entries.use-case';
import { ListMonthTransactionsUseCase } from '../../transactions/application/list-month-transactions.use-case';
import { Transaction } from '../../transactions/domain/transaction';
import { SpendingItem } from '../domain/sum-spending-by-category';

/** Purchases and recurring entries of a month, as they weigh in the budget. */
@Injectable()
export class MonthSpendingCollector {
  constructor(
    private readonly listMonthTransactions: ListMonthTransactionsUseCase,
    private readonly listBillPayments: ListBillPaymentsUseCase,
    private readonly listMonthlyEntries: ListMonthlyEntriesUseCase,
  ) {}

  async collect(month: YearMonth): Promise<SpendingItem[]> {
    const purchases = await this.findPurchasesThatPaidNoBill(month);
    const { bills } = await this.listMonthlyEntries.execute(month);
    return [
      ...purchases.map((purchase) => ({
        categoryId: purchase.categoryId,
        amount: purchase.facts.amount,
      })),
      ...bills.map((bill) => ({
        categoryId: bill.expense.categoryId,
        amount: bill.entry.amountToCount,
      })),
    ];
  }

  // A purchase that paid a bill is counted through the bill, so counting it too would double it.
  private async findPurchasesThatPaidNoBill(month: YearMonth): Promise<Transaction[]> {
    const { items } = await this.listMonthTransactions.execute(month);
    const purchases = items
      .map((item) => item.transaction)
      .filter((transaction) => !transaction.ignored);
    const payments = await this.listBillPayments.execute(purchases.map(({ id }) => id));
    const paidIds = new Set(payments.map((payment) => payment.transactionId));
    return purchases.filter((purchase) => !paidIds.has(purchase.id));
  }
}
