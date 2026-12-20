import { formatPastMoment } from '../../../shared/lib/dates';
import { useLastSync } from '../hooks/useLastSync';

export function LastSyncIndicator() {
  const lastSync = useLastSync();
  if (lastSync === undefined) {
    return null;
  }
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted">
      <span
        aria-hidden="true"
        className={`size-[7px] rounded-full ${lastSync ? 'bg-success' : 'bg-muted'}`}
      />
      {lastSync
        ? `Sincronizado ${formatPastMoment(lastSync, new Date())}`
        : 'Ainda não sincronizado'}
    </p>
  );
}
