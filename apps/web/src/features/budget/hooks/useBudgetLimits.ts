import type { CategoryLimitsResponse } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchCurrentLimits } from '../api/budget-api';
import { BUDGET_LIMITS_QUERY_KEY } from './budget-query-keys';

export type BudgetLimits = ReadonlyMap<string, number>;

const NO_LIMITS: BudgetLimits = new Map();

/** Cents of the limit in force this month, by category id; a category without one is absent. */
export function useBudgetLimits(): BudgetLimits {
  const { data } = useQuery({
    queryKey: BUDGET_LIMITS_QUERY_KEY,
    queryFn: fetchCurrentLimits,
    select: toLimitsByCategory,
  });
  return data ?? NO_LIMITS;
}

function toLimitsByCategory(limits: CategoryLimitsResponse): BudgetLimits {
  return new Map(limits.map(({ categoryId, amountCents }) => [categoryId, amountCents]));
}
