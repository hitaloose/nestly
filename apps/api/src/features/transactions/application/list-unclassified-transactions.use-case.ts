import { Inject, Injectable } from '@nestjs/common';
import { Account } from '../domain/account';
import { Transaction } from '../domain/transaction';
import { ACCOUNT_READER, AccountReader } from './ports/account.reader';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';

export interface UnclassifiedTransaction {
  transaction: Transaction;
  account: Account;
}

@Injectable()
export class ListUnclassifiedTransactionsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly transactionReader: TransactionReader,
    @Inject(ACCOUNT_READER) private readonly accountReader: AccountReader,
  ) {}

  async execute(): Promise<UnclassifiedTransaction[]> {
    const transactions = await this.transactionReader.findUnclassified();
    const accounts = await this.findAccountsOf(transactions);
    return transactions.map((transaction) => ({
      transaction,
      account: accountOf(transaction, accounts),
    }));
  }

  private async findAccountsOf(
    transactions: readonly Transaction[],
  ): Promise<Map<string, Account>> {
    const accountIds = [...new Set(transactions.map((transaction) => transaction.facts.accountId))];
    const accounts = await this.accountReader.findByIds(accountIds);
    return new Map(accounts.map((account) => [account.id, account]));
  }
}

function accountOf(transaction: Transaction, accounts: ReadonlyMap<string, Account>): Account {
  const account = accounts.get(transaction.facts.accountId);
  if (!account) {
    // The account_id foreign key makes this unreachable unless the data is corrupt.
    throw new Error(
      `Account ${transaction.facts.accountId} of transaction ${transaction.id} was not found`,
    );
  }
  return account;
}
