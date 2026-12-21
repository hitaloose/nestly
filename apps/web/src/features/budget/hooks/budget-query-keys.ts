import type { YearMonth } from '@nestly/shared';

/** Everything the budget shows; invalidate it whenever spending or limits change. */
export const BUDGET_QUERY_KEY = ['budget'] as const;
export const BUDGET_LIMITS_QUERY_KEY = [...BUDGET_QUERY_KEY, 'limits'] as const;

export function monthBudgetQueryKey(month: YearMonth) {
  return [...BUDGET_QUERY_KEY, 'month', month.toString()] as const;
}

export function categorySpendingQueryKey(categoryId: string | null, month: YearMonth) {
  return [...BUDGET_QUERY_KEY, 'category', categoryId, month.toString()] as const;
}
