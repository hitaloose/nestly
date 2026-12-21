import { InMemorySyncRunRepository } from '../testing/in-memory-sync-run.repository';
import { GetLastSyncRunUseCase } from './get-last-sync-run.use-case';

describe('GetLastSyncRunUseCase', () => {
  let syncRuns: InMemorySyncRunRepository;
  let getLastSyncRun: GetLastSyncRunUseCase;

  beforeEach(() => {
    syncRuns = new InMemorySyncRunRepository();
    getLastSyncRun = new GetLastSyncRunUseCase(syncRuns);
  });

  it('is null before the first sync', async () => {
    expect(await getLastSyncRun.execute()).toBeNull();
  });

  it('gives the sync that finished last', async () => {
    const run = {
      startedAt: new Date('2026-12-21T10:00:00.000Z'),
      finishedAt: new Date('2026-12-21T10:01:00.000Z'),
      createdTransactionIds: ['ifood'],
      updated: 1,
    };
    await syncRuns.save(run);

    expect(await getLastSyncRun.execute()).toEqual(run);
  });
});
