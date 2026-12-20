import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TRANSACTIONS_QUERY_KEY } from '../../transactions/hooks/transaction-query-keys';
import { runClassification } from '../api/classification-api';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';

export function useRunClassification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runClassification,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
      ]),
  });
}
