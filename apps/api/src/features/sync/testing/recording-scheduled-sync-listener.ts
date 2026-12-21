import { ScheduledSyncListener } from '../application/ports/scheduled-sync-listener';

export class RecordingScheduledSyncListener implements ScheduledSyncListener {
  successes = 0;
  failures = 0;

  onScheduledSyncSucceeded(): void {
    this.successes += 1;
  }

  onScheduledSyncFailed(): void {
    this.failures += 1;
  }
}
