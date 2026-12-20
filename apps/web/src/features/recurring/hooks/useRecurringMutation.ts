import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MONTHLY_ENTRIES_QUERY_KEY, RECURRING_QUERY_KEY } from './recurring-query-keys';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { FORECAST_QUERY_KEY } from '../../forecast/hooks/forecast-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';

// Registrations and monthly entries feed each other (names, averages), so both are refreshed.
export function useRecurringMutation<TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: RECURRING_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: MONTHLY_ENTRIES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: FORECAST_QUERY_KEY }),
      ]),
  });
}
