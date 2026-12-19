import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { MonthlyEntryFactory } from './monthly-entry-factory';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { MONTHLY_ENTRY_WRITER, MonthlyEntryWriter } from './ports/monthly-entry.writer';

/** Stores the entries a month is still missing, then answers every entry of that month. */
@Injectable()
export class MonthlyEntryGenerator {
  constructor(
    @Inject(MONTHLY_ENTRY_READER) private readonly reader: MonthlyEntryReader,
    @Inject(MONTHLY_ENTRY_WRITER) private readonly writer: MonthlyEntryWriter,
    private readonly factory: MonthlyEntryFactory,
  ) {}

  async entriesFor(
    month: YearMonth,
    activeExpenses: readonly RecurringExpense[],
  ): Promise<MonthlyEntry[]> {
    const existing = await this.reader.findByMonth(month);
    const missing = withoutEntry(activeExpenses, existing);
    if (missing.length === 0) {
      return existing;
    }
    await this.writer.insertMissing(await this.factory.buildFor(month, missing));
    // Read again: a concurrent request may have inserted some of them first.
    return this.reader.findByMonth(month);
  }
}

function withoutEntry(
  expenses: readonly RecurringExpense[],
  entries: readonly MonthlyEntry[],
): RecurringExpense[] {
  const withEntry = new Set(entries.map((entry) => entry.recurringExpenseId));
  return expenses.filter((expense) => !withEntry.has(expense.id));
}
