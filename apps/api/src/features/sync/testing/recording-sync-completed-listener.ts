import { SyncCompletedListener } from '../application/ports/sync-completed-listener';

export class RecordingSyncCompletedListener implements SyncCompletedListener {
  completions = 0;

  onSyncCompleted(): void {
    this.completions += 1;
  }
}
