import { useQuery } from '@tanstack/react-query';
import { fetchPaymentCandidates } from '../api/monthly-entries-api';
import { paymentCandidatesQueryKey } from './recurring-query-keys';

export function usePaymentCandidates(entryId: string) {
  return useQuery({
    queryKey: paymentCandidatesQueryKey(entryId),
    queryFn: () => fetchPaymentCandidates(entryId),
  });
}
