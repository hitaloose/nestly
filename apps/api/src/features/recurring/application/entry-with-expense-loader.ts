import { Inject, Injectable } from '@nestjs/common';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { findMonthlyEntryOrFail } from './find-monthly-entry-or-fail';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';

export interface EntryWithExpense {
  entry: MonthlyEntry;
  expense: RecurringExpense;
}

@Injectable()
export class EntryWithExpenseLoader {
  constructor(
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
  ) {}

  async load(entryId: string): Promise<EntryWithExpense> {
    const entry = await findMonthlyEntryOrFail(this.entries, entryId);
    const expense = await findRecurringExpenseOrFail(this.expenses, entry.recurringExpenseId);
    return { entry, expense };
  }
}
