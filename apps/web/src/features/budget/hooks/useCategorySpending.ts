import type { YearMonth } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchCategorySpending, fetchUncategorizedSpending } from '../api/budget-api';
import { categorySpendingQueryKey } from './budget-query-keys';

/** A null category stands for the purchases still without one. */
export function useCategorySpending(categoryId: string | null, month: YearMonth) {
  return useQuery({
    queryKey: categorySpendingQueryKey(categoryId, month),
    queryFn: () =>
      categoryId === null
        ? fetchUncategorizedSpending(month)
        : fetchCategorySpending(categoryId, month),
  });
}
