import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateSyncSchedule } from '../api/sync-api';
import { SYNC_SCHEDULE_QUERY_KEY } from './sync-query-keys';

export function useUpdateSyncSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSyncSchedule,
    onSuccess: (schedule) => queryClient.setQueryData(SYNC_SCHEDULE_QUERY_KEY, schedule),
  });
}
