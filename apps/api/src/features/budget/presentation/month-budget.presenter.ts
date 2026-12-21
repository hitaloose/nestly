import {
  BudgetCategoryResponse,
  CategoryBudgetResponse,
  MonthBudgetResponse,
  YearMonth,
} from '@nestly/shared';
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
    category: toBudgetCategoryResponse(row.category),
    limitCents: row.limit?.cents ?? null,
    spentCents: row.spent.cents,
    status: row.status,
  };
}

export function toBudgetCategoryResponse(category: Category): BudgetCategoryResponse {
  return { id: category.id, name: category.name.value, color: category.color.value };
}
