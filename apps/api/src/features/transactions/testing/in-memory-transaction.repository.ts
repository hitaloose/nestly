import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Transaction, TransactionProps } from '../domain/transaction';
import { TransactionFingerprint } from '../domain/transaction-fingerprint';
import { TransactionReader } from '../application/ports/transaction.reader';
import { TransactionWriter } from '../application/ports/transaction.writer';

export class InMemoryTransactionRepository implements TransactionReader, TransactionWriter {
  private readonly snapshots = new Map<string, TransactionProps>();

  async findByMonth(month: YearMonth): Promise<Transaction[]> {
    return this.restoreWhere((snapshot) => snapshot.facts.occurredOn.yearMonth.equals(month));
  }

  async findInPeriod(from: CalendarDate, to: CalendarDate): Promise<Transaction[]> {
    return this.restoreWhere(
      ({ facts }) => !facts.occurredOn.isBefore(from) && !to.isBefore(facts.occurredOn),
    );
  }

  async findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<Transaction[]> {
    return this.restoreWhere((snapshot) =>
      pluggyTransactionIds.includes(snapshot.pluggyTransactionId),
    );
  }

  async findByFingerprints(
    fingerprints: readonly TransactionFingerprint[],
  ): Promise<Transaction[]> {
    return this.restoreWhere(() => true).filter((transaction) =>
      fingerprints.some((fingerprint) => fingerprint.equals(transaction.fingerprint)),
    );
  }

  async findById(id: string): Promise<Transaction | null> {
    const snapshot = this.snapshots.get(id);
    return snapshot ? Transaction.restore(snapshot) : null;
  }

  async findByIds(ids: readonly string[]): Promise<Transaction[]> {
    return this.restoreWhere((snapshot) => ids.includes(snapshot.id));
  }

  async findUnclassified(): Promise<Transaction[]> {
    return this.restoreWhere((snapshot) => snapshot.classificationStatus === 'unclassified');
  }

  async findReclassifiableByMerchantKey(merchantKey: string): Promise<Transaction[]> {
    return this.restoreWhere(() => true).filter(
      (transaction) => transaction.merchantKey === merchantKey && transaction.isReclassifiable(),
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
    suggestedCategoryIds: [...transaction.suggestedCategoryIds],
    spending: transaction.spending,
  };
}
