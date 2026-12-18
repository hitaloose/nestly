export const SYNC_CONFIG = Symbol('SyncConfig');

export interface SyncConfig {
  itemIds: readonly string[];
}
