import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Account } from '../domain/account';
import { AccountUpserter } from './account-upserter';
import { Transaction } from '../domain/transaction';
import {
  ImportTransactionsCommand,
  ImportTransactionsResult,
  IncomingTransaction,
} from './import-transactions.command';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';
import { TRANSACTION_WRITER, TransactionWriter } from './ports/transaction.writer';
import { toTransactionFacts } from './to-transaction-facts';

@Injectable()
export class ImportTransactionsUseCase {
  constructor(
    private readonly accountUpserter: AccountUpserter,
    @Inject(TRANSACTION_READER) private readonly transactionReader: TransactionReader,
    @Inject(TRANSACTION_WRITER) private readonly transactionWriter: TransactionWriter,
  ) {}

  async execute(command: ImportTransactionsCommand): Promise<ImportTransactionsResult> {
    const accounts = await this.accountUpserter.upsert(command.accounts);
    const existing = await this.findExisting(command.transactions);
    const created = this.createNew(command.transactions, existing, accounts);
    const updated = this.updateChanged(command.transactions, existing, accounts);
    await this.transactionWriter.saveMany([...created, ...updated]);
    return { created: created.length, updated: updated.length };
  }

  private async findExisting(
    incoming: readonly IncomingTransaction[],
  ): Promise<Map<string, Transaction>> {
    const found = await this.transactionReader.findByPluggyIds(
      incoming.map((transaction) => transaction.pluggyTransactionId),
    );
    return new Map(found.map((transaction) => [transaction.pluggyTransactionId, transaction]));
  }

  private createNew(
    incoming: readonly IncomingTransaction[],
    existing: ReadonlyMap<string, Transaction>,
    accounts: ReadonlyMap<string, Account>,
  ): Transaction[] {
    return incoming
      .filter((transaction) => !existing.has(transaction.pluggyTransactionId))
      .map((transaction) =>
        Transaction.create({
          id: randomUUID(),
          pluggyTransactionId: transaction.pluggyTransactionId,
          facts: toTransactionFacts(transaction, accounts),
        }),
      );
  }

  private updateChanged(
    incoming: readonly IncomingTransaction[],
    existing: ReadonlyMap<string, Transaction>,
    accounts: ReadonlyMap<string, Account>,
  ): Transaction[] {
    const changed: Transaction[] = [];
    for (const transaction of incoming) {
      const stored = existing.get(transaction.pluggyTransactionId);
      const facts = toTransactionFacts(transaction, accounts);
      if (stored && !stored.hasFacts(facts)) {
        stored.updateFacts(facts);
        changed.push(stored);
      }
    }
    return changed;
  }
}
