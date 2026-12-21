import { useQuery } from '@tanstack/react-query';
import { fetchCards } from '../api/cards-api';
import { CARDS_QUERY_KEY } from './recurring-query-keys';

export function useCards() {
  return useQuery({ queryKey: CARDS_QUERY_KEY, queryFn: fetchCards });
}
