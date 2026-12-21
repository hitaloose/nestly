import { Inject, Injectable } from '@nestjs/common';
import { RecurringExpenseHasSettledEntriesError } from '../domain/recurring-errors';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';

/** For an expense registered by mistake; one that was ever paid is history and can only end. */
@Injectable()
export class DeleteRecurringExpenseUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly reader: RecurringExpenseReader,
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
  ) {}

  async execute(id: string): Promise<void> {
    await findRecurringExpenseOrFail(this.reader, id);
    await this.ensureNeverPaid(id);
    await this.writer.deleteWithOpenEntries(id);
  }

  private async ensureNeverPaid(id: string): Promise<void> {
    const history = await this.entries.findByRecurringExpenses([id]);
    if (history.some((entry) => entry.isSettled)) {
      throw new RecurringExpenseHasSettledEntriesError(id);
    }
  }
}
