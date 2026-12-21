import { Inject, Injectable } from '@nestjs/common';
import { RecurringExpense } from '../domain/recurring-expense';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';
import {
  RecurringRegistrationChanger,
  RecurringRegistrationChanges,
} from './recurring-registration-changer';

export interface UpdateRecurringExpenseInput extends RecurringRegistrationChanges {
  id: string;
}

@Injectable()
export class UpdateRecurringExpenseUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly reader: RecurringExpenseReader,
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    private readonly changer: RecurringRegistrationChanger,
  ) {}

  async execute(input: UpdateRecurringExpenseInput): Promise<RecurringExpense> {
    const expense = await findRecurringExpenseOrFail(this.reader, input.id);
    await this.changer.apply(expense, input);
    await this.writer.save(expense);
    return expense;
  }
}
