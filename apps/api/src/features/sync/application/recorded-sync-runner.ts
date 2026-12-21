import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { AllItemsSynchronizer, SyncResult } from './all-items-synchronizer';
import { SYNC_RUN_WRITER, SyncRunWriter } from './ports/sync-run.writer';

/** Syncs every item and keeps the run, so the daily report knows the purchases it brought. */
@Injectable()
export class RecordedSyncRunner {
  constructor(
    private readonly allItemsSynchronizer: AllItemsSynchronizer,
    @Inject(SYNC_RUN_WRITER) private readonly syncRuns: SyncRunWriter,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async run(): Promise<SyncResult> {
    const startedAt = this.clock.now();
    const result = await this.allItemsSynchronizer.syncAll();
    await this.syncRuns.save({
      startedAt,
      finishedAt: this.clock.now(),
      createdTransactionIds: result.createdIds,
      updated: result.updated,
    });
    return result;
  }
}
