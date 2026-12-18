export type ConnectionStatus = 'active' | 'needs_action' | 'outdated';

export interface ConnectionResponse {
  itemId: string;
  institution: string;
  status: ConnectionStatus;
  /** ISO 8601 instant, or null when the connection was never synced. */
  lastSyncedAt: string | null;
  /** ISO 8601 instant, or null when the bank gives no Open Finance consent expiry. */
  consentExpiresAt: string | null;
}

export interface SyncResultResponse {
  created: number;
  updated: number;
  syncedAt: string;
}

export interface SyncScheduleResponse {
  /** Daily time in America/Sao_Paulo, formatted as HH:mm. */
  time: string;
  nextRunAt: string;
}
