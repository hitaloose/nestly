import { Inject, Injectable } from '@nestjs/common';
import { Money } from '../../../shared/domain/money';
import { settleEntry } from '../domain/settle-entry';
import { findMonthlyEntryOrFail } from './find-monthly-entry-or-fail';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { MONTHLY_ENTRY_WRITER, MonthlyEntryWriter } from './ports/monthly-entry.writer';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';

export interface SettleMonthlyEntryInput {
  id: string;
  actualCents: number | null;
}

@Injectable()
export class SettleMonthlyEntryUseCase {
  constructor(
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
    @Inject(MONTHLY_ENTRY_WRITER) private readonly writer: MonthlyEntryWriter,
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
  ) {}

  async execute(input: SettleMonthlyEntryInput): Promise<void> {
    const entry = await findMonthlyEntryOrFail(this.entries, input.id);
    const expense = await findRecurringExpenseOrFail(this.expenses, entry.recurringExpenseId);
    const actual = input.actualCents === null ? null : Money.fromCents(input.actualCents);
    settleEntry(entry, expense.kind, actual);
    await this.writer.save(entry);
  }
}
