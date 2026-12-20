import { Inject, Injectable } from '@nestjs/common';
import { accountOf, findAccountsOf, TransactionWithAccount } from './accounts-of-transactions';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

/** Unknown Pluggy ids are left out. */
@Injectable()
export class ListTransactionsByPluggyIdsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly transactionReader: TransactionReader,
    @Inject(ACCOUNT_READER) private readonly accountReader: AccountReader,
  ) {}

  async execute(pluggyTransactionIds: readonly string[]): Promise<TransactionWithAccount[]> {
    const transactions = await this.transactionReader.findByPluggyIds(pluggyTransactionIds);
    const accounts = await findAccountsOf(this.accountReader, transactions);
    return transactions.map((transaction) => ({
      transaction,
      account: accountOf(accounts, transaction),
    }));
  }
}
