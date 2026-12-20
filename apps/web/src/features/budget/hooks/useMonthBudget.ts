import type { YearMonth } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchMonthBudget } from '../api/budget-api';
import { monthBudgetQueryKey } from './budget-query-keys';

export function useMonthBudget(month: YearMonth) {
  return useQuery({
    queryKey: monthBudgetQueryKey(month),
    queryFn: () => fetchMonthBudget(month),
  });
}
