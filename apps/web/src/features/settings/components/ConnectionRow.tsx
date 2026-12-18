import type { ConnectionResponse } from '@nestly/shared';
import { formatRelativeMoment } from '../../../shared/lib/dates';
import { ConnectionStatusBadge } from './ConnectionStatusBadge';

interface ConnectionRowProps {
  connection: ConnectionResponse;
  now: Date;
}

export function ConnectionRow({ connection, now }: ConnectionRowProps) {
  return (
    <li className="flex min-h-12 items-center justify-between gap-3 border-b border-divider py-1.5">
      <div>
        <p className="text-sm font-semibold">{connection.institution}</p>
        <p className="text-xs text-muted">
          Atualizado {formatRelativeMoment(connection.lastSyncedAt, now)}
        </p>
      </div>
      <ConnectionStatusBadge status={connection.status} />
    </li>
  );
}
