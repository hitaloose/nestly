import { Account } from '../domain/account';
import { Transaction } from '../domain/transaction';
import { AccountReader } from './ports/account.reader';

export type AccountsById = ReadonlyMap<string, Account>;

export interface TransactionWithAccount {
  transaction: Transaction;
  account: Account;
}

export async function findAccountsOf(
  reader: AccountReader,
  transactions: readonly Transaction[],
): Promise<AccountsById> {
  const accountIds = [...new Set(transactions.map((transaction) => transaction.facts.accountId))];
  const accounts = await reader.findByIds(accountIds);
  return new Map(accounts.map((account) => [account.id, account]));
}

export function accountOf(accounts: AccountsById, transaction: Transaction): Account {
  const { accountId } = transaction.facts;
  const account = accounts.get(accountId);
  if (!account) {
    // The account_id foreign key makes this unreachable unless the data is corrupt.
    throw new Error(`Account ${accountId} of transaction ${transaction.id} was not found`);
  }
  return account;
}
