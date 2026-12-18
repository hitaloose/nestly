import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import {
  IncomingAccount,
  IncomingTransaction,
} from '../../transactions/application/import-transactions.command';
import { ImportTransactionsUseCase } from '../../transactions/application/import-transactions.use-case';
import { importableAmountCents } from '../domain/importable-amount';
import { syncWindowStart } from '../domain/sync-window';
import {
  BANK_DATA_SOURCE,
  BankAccount,
  BankDataSource,
  BankItem,
  BankTransaction,
} from './ports/bank-data-source';

export interface ItemSyncResult {
  item: BankItem;
  created: number;
  updated: number;
  syncedAt: Date;
}

@Injectable()
export class ItemSynchronizer {
  constructor(
    @Inject(BANK_DATA_SOURCE) private readonly bank: BankDataSource,
    private readonly importTransactions: ImportTransactionsUseCase,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async sync(itemId: string): Promise<ItemSyncResult> {
    const syncedAt = this.clock.now();
    const item = await this.bank.fetchItem(itemId);
    const accounts = await this.bank.fetchAccounts(itemId);
    const transactions = await this.fetchPurchases(accounts, syncWindowStart(syncedAt));
    const result = await this.importTransactions.execute({
      accounts: accounts.map((account) => toIncomingAccount(account, item)),
      transactions,
    });
    return { item, ...result, syncedAt };
  }

  private async fetchPurchases(
    accounts: readonly BankAccount[],
    from: string,
  ): Promise<IncomingTransaction[]> {
    const purchases: IncomingTransaction[] = [];
    for (const account of accounts) {
      const transactions = await this.bank.fetchTransactions(account.pluggyAccountId, from);
      purchases.push(...toPurchases(transactions, account));
    }
    return purchases;
  }
}

function toIncomingAccount(account: BankAccount, item: BankItem): IncomingAccount {
  return {
    pluggyAccountId: account.pluggyAccountId,
    institution: item.institution,
    kind: account.kind,
    name: account.name,
  };
}

function toPurchases(
  transactions: readonly BankTransaction[],
  account: BankAccount,
): IncomingTransaction[] {
  return transactions.flatMap((transaction) => {
    const amountCents = importableAmountCents({
      ...transaction,
      accountKind: account.kind,
      accountOwnerDocument: account.ownerDocument,
    });
    return amountCents === null ? [] : [toIncomingTransaction(transaction, amountCents)];
  });
}

function toIncomingTransaction(
  transaction: BankTransaction,
  amountCents: number,
): IncomingTransaction {
  return {
    pluggyTransactionId: transaction.pluggyTransactionId,
    pluggyAccountId: transaction.pluggyAccountId,
    description: transaction.description,
    merchantName: transaction.merchantName,
    amountCents,
    occurredOn: transaction.occurredOn,
    installment: transaction.installment,
    pluggyStatus: transaction.pluggyStatus,
  };
}
