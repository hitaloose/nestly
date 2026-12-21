import { Inject, Injectable } from '@nestjs/common';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { accountOf, findAccountsOf, TransactionWithAccount } from './accounts-of-transactions';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

/** Both ends of the period are included. */
@Injectable()
export class ListPeriodTransactionsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly transactionReader: TransactionReader,
    @Inject(ACCOUNT_READER) private readonly accountReader: AccountReader,
  ) {}

  async execute(from: CalendarDate, to: CalendarDate): Promise<TransactionWithAccount[]> {
    const transactions = await this.transactionReader.findInPeriod(from, to);
    const accounts = await findAccountsOf(this.accountReader, transactions);
    return transactions.map((transaction) => ({
      transaction,
      account: accountOf(accounts, transaction),
    }));
  }
}
