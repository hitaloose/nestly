import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Account } from '../domain/account';
import {
  matchReappearedTransactions,
  ReportedTransaction,
} from '../domain/match-reappeared-transactions';
import { Transaction } from '../domain/transaction';
import { TransactionFingerprint } from '../domain/transaction-fingerprint';
import { AccountUpserter } from './account-upserter';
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
    const reported = command.transactions.map((transaction) => toReported(transaction, accounts));
    const known = await this.findKnown(reported);
    const reappeared = await this.findReappeared(reported, known);
    const stored = new Map([...known, ...reappeared]);
    const created = createNew(reported, stored);
    const updated = updateChanged(reported, stored, reappeared);
    await this.transactionWriter.saveMany([...created, ...updated]);
    return { createdIds: created.map(({ id }) => id), updated: updated.length };
  }

  private async findKnown(
    reported: readonly ReportedTransaction[],
  ): Promise<Map<string, Transaction>> {
    const found = await this.transactionReader.findByPluggyIds(
      reported.map((transaction) => transaction.pluggyTransactionId),
    );
    return new Map(found.map((transaction) => [transaction.pluggyTransactionId, transaction]));
  }

  private async findReappeared(
    reported: readonly ReportedTransaction[],
    known: ReadonlyMap<string, Transaction>,
  ): Promise<Map<string, Transaction>> {
    const newcomers = reported.filter((transaction) => !known.has(transaction.pluggyTransactionId));
    if (newcomers.length === 0) {
      return new Map();
    }
    const candidates = await this.transactionReader.findByFingerprints(
      newcomers.map((newcomer) => TransactionFingerprint.of(newcomer.facts)),
    );
    const reportedPluggyIds = new Set(
      reported.map((transaction) => transaction.pluggyTransactionId),
    );
    const matches = matchReappearedTransactions(newcomers, candidates, reportedPluggyIds);
    for (const [pluggyTransactionId, transaction] of matches) {
      transaction.rekey(pluggyTransactionId);
    }
    return matches;
  }
}

function toReported(
  transaction: IncomingTransaction,
  accounts: ReadonlyMap<string, Account>,
): ReportedTransaction {
  return {
    pluggyTransactionId: transaction.pluggyTransactionId,
    facts: toTransactionFacts(transaction, accounts),
  };
}

function createNew(
  reported: readonly ReportedTransaction[],
  stored: ReadonlyMap<string, Transaction>,
): Transaction[] {
  return reported
    .filter((transaction) => !stored.has(transaction.pluggyTransactionId))
    .map((transaction) => Transaction.create({ id: randomUUID(), ...transaction }));
}

function updateChanged(
  reported: readonly ReportedTransaction[],
  stored: ReadonlyMap<string, Transaction>,
  reappeared: ReadonlyMap<string, Transaction>,
): Transaction[] {
  const changed: Transaction[] = [];
  for (const { pluggyTransactionId, facts } of reported) {
    const transaction = stored.get(pluggyTransactionId);
    if (transaction && (reappeared.has(pluggyTransactionId) || !transaction.hasFacts(facts))) {
      transaction.updateFacts(facts);
      changed.push(transaction);
    }
  }
  return changed;
}
