import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CategoryResponse } from '@nestly/shared';
import { CATEGORIES_QUERY_KEY } from './category-query-keys';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';

export function useCategoryMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<CategoryResponse>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    // The budget shows category names, colors and whether they are archived.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
      ]),
  });
}
