import type { PaymentCandidateFilter } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchPaymentCandidates } from '../api/monthly-entries-api';
import { paymentCandidatesQueryKey } from './recurring-query-keys';

export function usePaymentCandidates(entryId: string, filter: PaymentCandidateFilter) {
  return useQuery({
    queryKey: paymentCandidatesQueryKey(entryId, filter),
    queryFn: () => fetchPaymentCandidates(entryId, filter),
  });
}
