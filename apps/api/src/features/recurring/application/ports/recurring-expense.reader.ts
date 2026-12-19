import { RecurringExpense } from '../../domain/recurring-expense';

export const RECURRING_EXPENSE_READER = Symbol('RecurringExpenseReader');

export interface RecurringExpenseReader {
  findAll(): Promise<RecurringExpense[]>;
  findById(id: string): Promise<RecurringExpense | null>;
}
