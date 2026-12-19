import { RecurringExpense } from '../domain/recurring-expense';
import { RecurringExpenseNotFoundError } from '../domain/recurring-errors';
import { RecurringExpenseReader } from './ports/recurring-expense.reader';

export async function findRecurringExpenseOrFail(
  reader: RecurringExpenseReader,
  id: string,
): Promise<RecurringExpense> {
  const expense = await reader.findById(id);
  if (!expense) {
    throw new RecurringExpenseNotFoundError(id);
  }
  return expense;
}
