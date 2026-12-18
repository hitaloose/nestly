import { useQuery } from '@tanstack/react-query';
import { fetchConnections } from '../api/sync-api';
import { CONNECTIONS_QUERY_KEY } from './sync-query-keys';

export function useConnections() {
  return useQuery({ queryKey: CONNECTIONS_QUERY_KEY, queryFn: fetchConnections });
}
