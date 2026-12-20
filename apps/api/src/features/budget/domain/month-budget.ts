import { BudgetStatus } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { budgetStatusOf } from './budget-status';
import { CategorySpending, SpendingItem, sumSpendingByCategory } from './sum-spending-by-category';

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });

/** What the budget needs to know about a category; the rows hand the category back. */
export interface BudgetCategory {
  id: string;
  name: { value: string };
  isArchived: boolean;
}

export interface CategoryBudgetRow<C extends BudgetCategory> {
  category: C;
  limit: Money | null;
  spent: Money;
  status: BudgetStatus | null;
}

export interface MonthBudget<C extends BudgetCategory> {
  planned: Money;
  spent: Money;
  free: Money;
  limited: CategoryBudgetRow<C>[];
  unlimited: CategoryBudgetRow<C>[];
  uncategorized: Money;
}

export interface MonthBudgetInput<C extends BudgetCategory> {
  categories: readonly C[];
  /** The limit in force of each category that has one. */
  limits: ReadonlyMap<string, Money>;
  spending: readonly SpendingItem[];
}

export function buildMonthBudget<C extends BudgetCategory>(
  input: MonthBudgetInput<C>,
): MonthBudget<C> {
  const spending = sumSpendingByCategory(input.spending);
  const rows = input.categories.flatMap((category) => toRow(category, input.limits, spending));
  const limited = sortBySpending(rows.filter((row) => row.limit !== null));
  const spent = Money.sum(input.spending.map((item) => item.amount));
  const planned = Money.sum(limited.map((row) => row.limit ?? Money.zero()));
  return {
    planned,
    spent,
    free: planned.subtract(spent),
    limited,
    unlimited: sortBySpending(rows.filter((row) => row.limit === null)),
    uncategorized: spending.uncategorized,
  };
}

function toRow<C extends BudgetCategory>(
  category: C,
  limits: ReadonlyMap<string, Money>,
  spending: CategorySpending,
): CategoryBudgetRow<C>[] {
  const spent = spending.byCategory.get(category.id);
  const limit = limits.get(category.id) ?? null;
  if (!isShown(category, limit, spent)) {
    return [];
  }
  const total = spent ?? Money.zero();
  return [{ category, limit, spent: total, status: limit && budgetStatusOf(total, limit) }];
}

// A limit keeps an active category on screen; anything else shows only when it had spending.
function isShown(category: BudgetCategory, limit: Money | null, spent: Money | undefined): boolean {
  if (spent !== undefined) {
    return true;
  }
  return limit !== null && !category.isArchived;
}

function sortBySpending<C extends BudgetCategory>(
  rows: CategoryBudgetRow<C>[],
): CategoryBudgetRow<C>[] {
  return [...rows].sort(
    (first, second) =>
      second.spent.cents - first.spent.cents ||
      collator.compare(first.category.name.value, second.category.name.value),
  );
}
