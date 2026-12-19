import { Inject, Injectable } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { RecurringExpense } from '../domain/recurring-expense';
import { indexCategoriesById } from './categories-by-id';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';
import { RecurringExpenseOverview, RecurringOverviewBuilder } from './recurring-overview-builder';

@Injectable()
export class ListRecurringExpensesUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
    private readonly listCategories: ListCategoriesUseCase,
    private readonly overviewBuilder: RecurringOverviewBuilder,
  ) {}

  async execute(): Promise<RecurringExpenseOverview[]> {
    const expenses = sortByName(await this.expenses.findAll());
    const categories = indexCategoriesById(await this.listCategories.execute());
    return this.overviewBuilder.build(expenses, categories);
  }
}

function sortByName(expenses: readonly RecurringExpense[]): RecurringExpense[] {
  return [...expenses].sort((first, second) =>
    first.name.value.localeCompare(second.name.value, 'pt-BR'),
  );
}
