import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { CategoriesById, categoryFrom, indexCategoriesById } from './categories-by-id';
import { MonthEntries, MonthEntriesProvider } from './month-entries-provider';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';

export interface MonthlyBill {
  entry: MonthlyEntry;
  expense: RecurringExpense;
  category: Category;
  /** YYYY-MM-DD */
  dueDate: string;
  projected: boolean;
}

export interface MonthBills {
  month: YearMonth;
  bills: MonthlyBill[];
  total: Money;
  openCount: number;
}

@Injectable()
export class ListMonthlyEntriesUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
    private readonly monthEntries: MonthEntriesProvider,
    private readonly listCategories: ListCategoriesUseCase,
  ) {}

  async execute(month: YearMonth): Promise<MonthBills> {
    const expenses = await this.expenses.findAll();
    const active = expenses.filter((expense) => expense.isActiveIn(month));
    const monthEntries = await this.monthEntries.entriesFor(month, active);
    const categories = indexCategoriesById(await this.listCategories.execute());
    const bills = sortByDueDate(toBills(monthEntries, expenses, categories));
    return { month, bills, total: totalOf(bills), openCount: openCountOf(bills) };
  }
}

function toBills(
  monthEntries: MonthEntries,
  expenses: readonly RecurringExpense[],
  categories: CategoriesById,
): MonthlyBill[] {
  const expensesById = new Map(expenses.map((expense) => [expense.id, expense]));
  return monthEntries.entries.flatMap((entry) => {
    const expense = expensesById.get(entry.recurringExpenseId);
    if (!expense) {
      return [];
    }
    return [
      {
        entry,
        expense,
        category: categoryFrom(categories, expense.categoryId),
        dueDate: expense.dueDay.dueDateIn(entry.month),
        projected: monthEntries.projected,
      },
    ];
  });
}

function sortByDueDate(bills: MonthlyBill[]): MonthlyBill[] {
  return [...bills].sort(
    (first, second) =>
      first.dueDate.localeCompare(second.dueDate) ||
      first.expense.name.value.localeCompare(second.expense.name.value, 'pt-BR'),
  );
}

function totalOf(bills: readonly MonthlyBill[]): Money {
  return Money.sum(bills.map((bill) => bill.entry.amountToCount));
}

// A projected month has nothing to settle yet.
function openCountOf(bills: readonly MonthlyBill[]): number {
  return bills.filter((bill) => !bill.projected && !bill.entry.isSettled).length;
}
