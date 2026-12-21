import { useQuery } from '@tanstack/react-query';
import { fetchCardCharges } from '../api/cards-api';
import { cardChargesQueryKey } from './recurring-query-keys';

export function useCardCharges(cardAccountId: string) {
  return useQuery({
    queryKey: cardChargesQueryKey(cardAccountId),
    queryFn: () => fetchCardCharges(cardAccountId),
  });
}
