import { CategoryBudgetResponse, MonthBudgetResponse, YearMonth } from '@nestly/shared';
import { Category } from '../../categories/domain/category';
import { CategoryBudgetRow, MonthBudget } from '../domain/month-budget';

export function toMonthBudgetResponse(
  month: YearMonth,
  budget: MonthBudget<Category>,
): MonthBudgetResponse {
  return {
    month: month.toString(),
    plannedCents: budget.planned.cents,
    spentCents: budget.spent.cents,
    freeCents: budget.free.cents,
    limited: budget.limited.map(toCategoryBudgetResponse),
    unlimited: budget.unlimited.map(toCategoryBudgetResponse),
    uncategorizedCents: budget.uncategorized.cents,
  };
}

export function toCategoryBudgetResponse(row: CategoryBudgetRow<Category>): CategoryBudgetResponse {
  return {
    category: {
      id: row.category.id,
      name: row.category.name.value,
      color: row.category.color.value,
    },
    limitCents: row.limit?.cents ?? null,
    spentCents: row.spent.cents,
    status: row.status,
  };
}
