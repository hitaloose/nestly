import { Inject, Injectable } from '@nestjs/common';
import { RecurringExpense } from '../domain/recurring-expense';
import { LinkCardChargesUseCase } from './link-card-charges.use-case';
import { RECURRING_EXPENSE_WRITER, RecurringExpenseWriter } from './ports/recurring-expense.writer';

/** Saves an expense and links at once the charges its card already has, without waiting a sync. */
@Injectable()
export class RecurringExpenseSaver {
  constructor(
    @Inject(RECURRING_EXPENSE_WRITER) private readonly writer: RecurringExpenseWriter,
    private readonly linkCardCharges: LinkCardChargesUseCase,
  ) {}

  async save(expense: RecurringExpense): Promise<void> {
    await this.writer.save(expense);
    if (expense.cardCharge !== null) {
      await this.linkCardCharges.execute();
    }
  }
}
