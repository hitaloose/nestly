import { RecurringExpense } from '../../domain/recurring-expense';

export const RECURRING_EXPENSE_WRITER = Symbol('RecurringExpenseWriter');

export interface RecurringExpenseWriter {
  /** Saves the registration and adds new value versions; stored versions never change. */
  save(expense: RecurringExpense): Promise<void>;
  /** Fails, deleting nothing, when the expense has a settled entry. */
  deleteWithOpenEntries(id: string): Promise<void>;
}
