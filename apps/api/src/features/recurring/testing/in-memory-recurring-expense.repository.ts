import { RecurringExpenseReader } from '../application/ports/recurring-expense.reader';
import { RecurringExpenseWriter } from '../application/ports/recurring-expense.writer';
import { RecurringExpense, RecurringExpenseProps } from '../domain/recurring-expense';

export class InMemoryRecurringExpenseRepository
  implements RecurringExpenseReader, RecurringExpenseWriter
{
  private readonly snapshots = new Map<string, RecurringExpenseProps>();

  async findAll(): Promise<RecurringExpense[]> {
    return [...this.snapshots.values()].map((snapshot) => RecurringExpense.restore(snapshot));
  }

  async findById(id: string): Promise<RecurringExpense | null> {
    const snapshot = this.snapshots.get(id);
    return snapshot ? RecurringExpense.restore(snapshot) : null;
  }

  async save(expense: RecurringExpense): Promise<void> {
    this.snapshots.set(expense.id, snapshotOf(expense));
  }

  async deleteWithOpenEntries(id: string): Promise<void> {
    this.snapshots.delete(id);
  }
}

function snapshotOf(expense: RecurringExpense): RecurringExpenseProps {
  return {
    id: expense.id,
    name: expense.name,
    kind: expense.kind,
    categoryId: expense.categoryId,
    dueDay: expense.dueDay,
    startMonth: expense.startMonth,
    endMonth: expense.endMonth,
    cardCharge: expense.cardCharge,
    valueVersions: expense.valueVersions,
  };
}
