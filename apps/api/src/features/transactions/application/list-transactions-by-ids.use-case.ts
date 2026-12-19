import { Inject, Injectable } from '@nestjs/common';
import { accountOf, findAccountsOf, TransactionWithAccount } from './accounts-of-transactions';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

/** Unknown ids are left out, so callers decide whether a missing transaction is an error. */
@Injectable()
export class ListTransactionsByIdsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly transactionReader: TransactionReader,
    @Inject(ACCOUNT_READER) private readonly accountReader: AccountReader,
  ) {}

  async execute(ids: readonly string[]): Promise<TransactionWithAccount[]> {
    const transactions = await this.transactionReader.findByIds(ids);
    const accounts = await findAccountsOf(this.accountReader, transactions);
    return transactions.map((transaction) => ({
      transaction,
      account: accountOf(accounts, transaction),
    }));
  }
}
