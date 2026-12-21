import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TRANSACTIONS_QUERY_KEY } from '../../transactions/hooks/transaction-query-keys';
import { runSync } from '../api/sync-api';
import { CONNECTIONS_QUERY_KEY } from './sync-query-keys';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import {
  MONTHLY_ENTRIES_QUERY_KEY,
  RECURRING_QUERY_KEY,
} from '../../recurring/hooks/recurring-query-keys';
import { FORECAST_QUERY_KEY } from '../../forecast/hooks/forecast-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';

export function useRunSync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runSync,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CONNECTIONS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: RECURRING_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: MONTHLY_ENTRIES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: FORECAST_QUERY_KEY }),
      ]),
  });
}
