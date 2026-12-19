import type { ConnectionResponse } from '@nestly/shared';
import { formatCalendarDate } from '../../../shared/lib/dates';
import { Card } from '../../../shared/ui/Card';
import { useConnections } from '../hooks/useConnections';
import { useRunSync } from '../hooks/useRunSync';
import { earliestConsentExpiry } from '../lib/earliest-consent-expiry';
import { describeSyncResult, syncErrorMessage } from '../lib/sync-messages';
import { ClassificationRow } from './ClassificationRow';
import { ConnectionRow } from './ConnectionRow';
import { SyncScheduleRow } from './SyncScheduleRow';

const PLUGGY_REFRESH_NOTE = 'A Pluggy atualiza 1x por dia';

export function ConnectionsSection() {
  const { data: connections } = useConnections();
  const runSync = useRunSync();
  const now = new Date();

  return (
    <section className="flex flex-col gap-1.5" aria-labelledby="connections-title">
      <div className="flex items-center justify-between">
        <h2
          id="connections-title"
          className="text-xs font-semibold tracking-wider text-muted uppercase"
        >
          Conexões · Meu Pluggy
        </h2>
        <button
          type="button"
          disabled={runSync.isPending}
          onClick={() => runSync.mutate()}
          className="min-h-touch text-[13px] font-semibold text-primary disabled:text-muted"
        >
          {runSync.isPending ? 'Buscando…' : 'Buscar agora'}
        </button>
      </div>
      {runSync.isSuccess && (
        <p role="status" className="text-xs text-success">
          {describeSyncResult(runSync.data)}
        </p>
      )}
      {runSync.isError && (
        <p role="alert" className="text-xs text-danger">
          {syncErrorMessage(runSync.error)}
        </p>
      )}
      <Card>
        <ConnectionList connections={connections} now={now} />
        <SyncScheduleRow now={now} />
        <ClassificationRow />
        <p className="py-2.5 text-xs leading-relaxed text-muted">
          {refreshNote(connections ?? [])}
        </p>
      </Card>
    </section>
  );
}

function ConnectionList({
  connections,
  now,
}: {
  connections: ConnectionResponse[] | undefined;
  now: Date;
}) {
  if (connections?.length === 0) {
    return (
      <p className="border-b border-divider py-3 text-sm text-muted">Nenhuma busca feita ainda.</p>
    );
  }
  return (
    <ul>
      {connections?.map((connection) => (
        <ConnectionRow key={connection.itemId} connection={connection} now={now} />
      ))}
    </ul>
  );
}

function refreshNote(connections: readonly ConnectionResponse[]): string {
  const expiry = earliestConsentExpiry(connections);
  return expiry
    ? `${PLUGGY_REFRESH_NOTE} · consentimento vence em ${formatCalendarDate(expiry)}`
    : PLUGGY_REFRESH_NOTE;
}
