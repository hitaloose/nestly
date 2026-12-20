import type { CategorizeTransactionRequest } from '@nestly/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LEARNED_MERCHANTS_QUERY_KEY } from '../../categories/hooks/learned-merchant-query-keys';
import { categorizeTransaction } from '../api/transactions-api';
import { TRANSACTIONS_QUERY_KEY } from './transaction-query-keys';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';

interface CategorizeVariables extends CategorizeTransactionRequest {
  transactionId: string;
}

// A learned rule reclassifies the merchant in every month, so every month is refetched.
export function useCategorizeTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transactionId, ...request }: CategorizeVariables) =>
      categorizeTransaction(transactionId, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: LEARNED_MERCHANTS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
      ]),
  });
}
