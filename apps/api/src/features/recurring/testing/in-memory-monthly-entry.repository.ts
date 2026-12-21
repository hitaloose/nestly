import { YearMonth } from '@nestly/shared';
import { MonthlyEntryReader } from '../application/ports/monthly-entry.reader';
import { MonthlyEntryWriter } from '../application/ports/monthly-entry.writer';
import { MonthlyEntry, MonthlyEntryProps } from '../domain/monthly-entry';

export class InMemoryMonthlyEntryRepository implements MonthlyEntryReader, MonthlyEntryWriter {
  private readonly snapshots = new Map<string, MonthlyEntryProps>();

  async findById(id: string): Promise<MonthlyEntry | null> {
    const snapshot = this.snapshots.get(id);
    return snapshot ? MonthlyEntry.restore(snapshot) : null;
  }

  async findByMonth(month: YearMonth): Promise<MonthlyEntry[]> {
    return this.findWhere((snapshot) => snapshot.month.equals(month));
  }

  async findByRecurringExpenses(recurringExpenseIds: readonly string[]): Promise<MonthlyEntry[]> {
    return this.findWhere((snapshot) => recurringExpenseIds.includes(snapshot.recurringExpenseId));
  }

  async findByPaidTransactionIds(transactionIds: readonly string[]): Promise<MonthlyEntry[]> {
    return this.findWhere(
      (snapshot) =>
        snapshot.paidByTransactionId !== null &&
        transactionIds.includes(snapshot.paidByTransactionId),
    );
  }

  async save(entry: MonthlyEntry): Promise<void> {
    this.snapshots.set(entry.id, snapshotOf(entry));
  }

  async insertMissing(entries: readonly MonthlyEntry[]): Promise<void> {
    for (const entry of entries) {
      if (!this.hasEntryFor(entry)) {
        await this.save(entry);
      }
    }
  }

  private hasEntryFor(entry: MonthlyEntry): boolean {
    return [...this.snapshots.values()].some(
      (snapshot) =>
        snapshot.recurringExpenseId === entry.recurringExpenseId &&
        snapshot.month.equals(entry.month),
    );
  }

  private findWhere(matches: (snapshot: MonthlyEntryProps) => boolean): MonthlyEntry[] {
    return [...this.snapshots.values()]
      .filter(matches)
      .map((snapshot) => MonthlyEntry.restore(snapshot));
  }
}

function snapshotOf(entry: MonthlyEntry): MonthlyEntryProps {
  return {
    id: entry.id,
    recurringExpenseId: entry.recurringExpenseId,
    month: entry.month,
    expected: entry.expected,
    actual: entry.actual,
    paidByTransactionId: entry.paidByTransactionId,
    autoLinkBlocked: entry.autoLinkBlocked,
  };
}
