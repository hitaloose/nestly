import { ConnectionResponse, SyncResultResponse, SyncScheduleResponse } from '@nestly/shared';
import { ScheduledSync } from '../application/scheduled-sync';
import { SyncResult } from '../application/sync-connections.use-case';
import { Connection } from '../domain/connection';

export function toSyncResultResponse(result: SyncResult): SyncResultResponse {
  return {
    created: result.created,
    updated: result.updated,
    syncedAt: result.syncedAt.toISOString(),
  };
}

export function toConnectionResponse(connection: Connection): ConnectionResponse {
  return {
    itemId: connection.itemId,
    institution: connection.institution,
    status: connection.status,
    lastSyncedAt: connection.lastSyncedAt.toISOString(),
    consentExpiresAt: connection.consentExpiresAt?.toISOString() ?? null,
  };
}

export function toSyncScheduleResponse(scheduled: ScheduledSync): SyncScheduleResponse {
  return { time: scheduled.schedule.time, nextRunAt: scheduled.nextRunAt.toISOString() };
}
