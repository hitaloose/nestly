import { useConnections } from '../../settings/hooks/useConnections';
import { latestSyncOf } from '../lib/latest-sync';

/** The instant of the latest sync: undefined while loading, null before the first sync. */
export function useLastSync(): string | null | undefined {
  const { data } = useConnections();
  return data && latestSyncOf(data);
}
