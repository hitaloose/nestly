import { YearMonth } from '@nestly/shared';
import { Transaction, TransactionProps } from '../domain/transaction';
import { TransactionReader } from '../application/ports/transaction.reader';
import { TransactionWriter } from '../application/ports/transaction.writer';

export class InMemoryTransactionRepository implements TransactionReader, TransactionWriter {
  private readonly snapshots = new Map<string, TransactionProps>();

  async findByMonth(month: YearMonth): Promise<Transaction[]> {
    return this.restoreWhere((snapshot) => snapshot.facts.occurredOn.yearMonth.equals(month));
  }

  async findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<Transaction[]> {
    return this.restoreWhere((snapshot) =>
      pluggyTransactionIds.includes(snapshot.pluggyTransactionId),
    );
  }

  async saveMany(transactions: readonly Transaction[]): Promise<void> {
    for (const transaction of transactions) {
      this.snapshots.set(transaction.id, snapshotOf(transaction));
    }
  }

  private restoreWhere(matches: (snapshot: TransactionProps) => boolean): Transaction[] {
    return [...this.snapshots.values()]
      .filter(matches)
      .map((snapshot) => Transaction.restore(snapshot));
  }
}

function snapshotOf(transaction: Transaction): TransactionProps {
  return {
    id: transaction.id,
    pluggyTransactionId: transaction.pluggyTransactionId,
    facts: { ...transaction.facts },
    categoryId: transaction.categoryId,
    classificationStatus: transaction.classificationStatus,
  };
}
