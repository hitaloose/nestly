import { SyncRun } from '../../domain/sync-run';

export const SYNC_RUN_READER = Symbol('SyncRunReader');

export interface SyncRunReader {
  /** The sync that finished last, or null before the first one. */
  findLatest(): Promise<SyncRun | null>;
}
