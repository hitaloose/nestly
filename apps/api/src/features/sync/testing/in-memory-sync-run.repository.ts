import { SyncRunReader } from '../application/ports/sync-run.reader';
import { SyncRunWriter } from '../application/ports/sync-run.writer';
import { SyncRun } from '../domain/sync-run';

export class InMemorySyncRunRepository implements SyncRunReader, SyncRunWriter {
  private readonly runs: SyncRun[] = [];

  async findLatest(): Promise<SyncRun | null> {
    return this.runs.reduce<SyncRun | null>(
      (latest, run) => (latest && latest.finishedAt >= run.finishedAt ? latest : run),
      null,
    );
  }

  async save(run: SyncRun): Promise<void> {
    this.runs.push({ ...run, createdTransactionIds: [...run.createdTransactionIds] });
  }
}
