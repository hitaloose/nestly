import { Inject, Injectable } from '@nestjs/common';
import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { DueDay } from '../domain/due-day';
import { RecurringExpense } from '../domain/recurring-expense';
import { RecurringName } from '../domain/recurring-name';
import { CardChargeAssigner, CardChargeChoice } from './card-charge-assigner';
import { findRecurringExpenseOrFail } from './find-recurring-expense-or-fail';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';

export interface UpdateRecurringExpenseInput extends CardChargeChoice {
  id: string;
  name?: string;
  categoryId?: string;
  dueDay?: number;
}

@Injectable()
export class UpdateRecurringExpenseUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly reader: RecurringExpenseReader,
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    private readonly getActiveCategory: GetActiveCategoryUseCase,
    private readonly cardCharge: CardChargeAssigner,
  ) {}

  async execute(input: UpdateRecurringExpenseInput): Promise<RecurringExpense> {
    const expense = await findRecurringExpenseOrFail(this.reader, input.id);
    applyRegistrationChanges(expense, input);
    if (input.categoryId !== undefined) {
      await this.getActiveCategory.execute(input.categoryId);
      expense.changeCategory(input.categoryId);
    }
    await this.cardCharge.assign(expense, input);
    await this.writer.save(expense);
    return expense;
  }
}

function applyRegistrationChanges(
  expense: RecurringExpense,
  input: UpdateRecurringExpenseInput,
): void {
  if (input.name !== undefined) {
    expense.rename(RecurringName.create(input.name));
  }
  if (input.dueDay !== undefined) {
    expense.changeDueDay(DueDay.create(input.dueDay));
  }
}
