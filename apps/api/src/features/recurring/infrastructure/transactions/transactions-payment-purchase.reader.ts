import { Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { TransactionWithAccount } from '../../../transactions/application/accounts-of-transactions';
import { ListMonthTransactionsUseCase } from '../../../transactions/application/list-month-transactions.use-case';
import { ListPeriodTransactionsUseCase } from '../../../transactions/application/list-period-transactions.use-case';
import { ListTransactionsByIdsUseCase } from '../../../transactions/application/list-transactions-by-ids.use-case';
import {
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from '../../application/ports/payment-purchase.reader';

/** Reads the bank purchases through the use cases the transactions feature exports. */
@Injectable()
export class TransactionsPaymentPurchaseReader implements PaymentPurchaseReader {
  constructor(
    private readonly listTransactionsByIds: ListTransactionsByIdsUseCase,
    private readonly listMonthTransactions: ListMonthTransactionsUseCase,
    private readonly listPeriodTransactions: ListPeriodTransactionsUseCase,
  ) {}

  async findByIds(ids: readonly string[]): Promise<PaymentPurchaseDetails[]> {
    const found = await this.listTransactionsByIds.execute(ids);
    return found.map(toPaymentPurchase);
  }

  async findInMonths(months: readonly YearMonth[]): Promise<PaymentPurchaseDetails[]> {
    const monthly = await Promise.all(
      months.map((month) => this.listMonthTransactions.execute(month)),
    );
    return toCountedPurchases(monthly.flatMap((month) => month.items));
  }

  async findInPeriod(from: CalendarDate, to: CalendarDate): Promise<PaymentPurchaseDetails[]> {
    return toCountedPurchases(await this.listPeriodTransactions.execute(from, to));
  }
}

// An ignored purchase counts nowhere, so it cannot be what paid a bill either.
function toCountedPurchases(items: readonly TransactionWithAccount[]): PaymentPurchaseDetails[] {
  return items.filter((item) => !item.transaction.ignored).map(toPaymentPurchase);
}

function toPaymentPurchase({
  transaction,
  account,
}: TransactionWithAccount): PaymentPurchaseDetails {
  return {
    id: transaction.id,
    amount: transaction.facts.amount,
    occurredOn: transaction.facts.occurredOn.value,
    displayName: transaction.displayName,
    institution: account.institution,
    accountId: account.id,
    isInstallment: transaction.facts.installment !== null,
  };
}
