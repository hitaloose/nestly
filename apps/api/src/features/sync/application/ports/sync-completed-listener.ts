export const SYNC_COMPLETED_LISTENER = Symbol('SyncCompletedListener');

/** Told after every successful sync, so other features can react to fresh transactions. */
export interface SyncCompletedListener {
  // Returns nothing on purpose: a listener must not hold the sync or make it fail.
  onSyncCompleted(): void;
}
