export const SCHEDULED_SYNC_LISTENER = Symbol('ScheduledSyncListener');

/** Told how each daily sync of the cron ended; the manual sync never tells it. */
export interface ScheduledSyncListener {
  // Return nothing on purpose: a listener must not hold the cron tick or make it fail.
  onScheduledSyncSucceeded(): void;
  onScheduledSyncFailed(): void;
}
