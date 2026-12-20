import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { RecurringExpense } from '../domain/recurring-expense';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';

@Injectable()
export class EndRecurringExpenseUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly reader: RecurringExpenseReader,
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(id: string): Promise<RecurringExpense> {
    const expense = await findRecurringExpenseOrFail(this.reader, id);
    expense.end(currentMonthOf(this.clock));
    await this.writer.save(expense);
    return expense;
  }
}
