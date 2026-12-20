import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CategoryResponse } from '@nestly/shared';
import { CATEGORIES_QUERY_KEY } from './category-query-keys';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { FORECAST_QUERY_KEY } from '../../forecast/hooks/forecast-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';

export function useCategoryMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<CategoryResponse>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    // The budget shows names, colors and archiving; the forecast, the planned total they add up to.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: FORECAST_QUERY_KEY }),
      ]),
  });
}
