import { SyncRun } from '../../domain/sync-run';

export const SYNC_RUN_WRITER = Symbol('SyncRunWriter');

export interface SyncRunWriter {
  save(run: SyncRun): Promise<void>;
}
