import { useQuery } from '@tanstack/react-query';
import { fetchSyncSchedule } from '../api/sync-api';
import { SYNC_SCHEDULE_QUERY_KEY } from './sync-query-keys';

export function useSyncSchedule() {
  return useQuery({ queryKey: SYNC_SCHEDULE_QUERY_KEY, queryFn: fetchSyncSchedule });
}
