import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { FORECAST_QUERY_KEY } from '../../forecast/hooks/forecast-query-keys';
import { MONTHLY_ENTRIES_QUERY_KEY } from '../../recurring/hooks/recurring-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';
import { countTransactionAgain, ignoreTransaction } from '../api/transactions-api';
import { TRANSACTIONS_QUERY_KEY } from './transaction-query-keys';

interface SpendingVariables {
  transactionId: string;
  ignore: boolean;
}

// An ignored purchase leaves every total, so every screen that sums purchases is refetched.
export function useTransactionSpending() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transactionId, ignore }: SpendingVariables) =>
      ignore ? ignoreTransaction(transactionId) : countTransactionAgain(transactionId),
    onSuccess: () =>
      Promise.all(
        [
          TRANSACTIONS_QUERY_KEY,
          BUDGET_QUERY_KEY,
          SUMMARY_QUERY_KEY,
          FORECAST_QUERY_KEY,
          MONTHLY_ENTRIES_QUERY_KEY,
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
}
