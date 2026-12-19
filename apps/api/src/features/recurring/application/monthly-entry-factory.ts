import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { expectedAmountFor } from '../domain/expected-amount-for';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';

/** Builds open entries for a month, each expecting the amount its expense has in that month. */
@Injectable()
export class MonthlyEntryFactory {
  constructor(@Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader) {}

  async buildFor(month: YearMonth, expenses: readonly RecurringExpense[]): Promise<MonthlyEntry[]> {
    const history = await this.historyOfEstimated(expenses);
    return expenses.map((expense) =>
      MonthlyEntry.create({
        id: randomUUID(),
        recurringExpenseId: expense.id,
        month,
        expected: expectedAmountFor(expense, month, historyOf(expense, history)),
      }),
    );
  }

  // Only estimated expenses look back at earlier months.
  private async historyOfEstimated(expenses: readonly RecurringExpense[]): Promise<MonthlyEntry[]> {
    const estimatedIds = expenses
      .filter((expense) => expense.kind === 'estimated')
      .map((expense) => expense.id);
    return estimatedIds.length === 0 ? [] : this.entries.findByRecurringExpenses(estimatedIds);
  }
}

function historyOf(expense: RecurringExpense, history: readonly MonthlyEntry[]): MonthlyEntry[] {
  return history.filter((entry) => entry.recurringExpenseId === expense.id);
}
