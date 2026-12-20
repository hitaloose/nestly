import type { ConnectionResponse } from '@nestly/shared';

/** The instant of the most recent sync among the connections, or null before the first one. */
export function latestSyncOf(connections: readonly ConnectionResponse[]): string | null {
  const instants = connections.map((connection) => connection.lastSyncedAt).sort();
  return instants.at(-1) ?? null;
}
