import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TRANSACTIONS_QUERY_KEY } from '../../transactions/hooks/transaction-query-keys';
import { runClassification } from '../api/classification-api';

export function useRunClassification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runClassification,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY }),
  });
}
