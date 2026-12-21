import { SyncRunReader } from '../application/ports/sync-run.reader';
import { SyncRunWriter } from '../application/ports/sync-run.writer';
import { SyncRun } from '../domain/sync-run';

export type SyncRunRepository = SyncRunReader & SyncRunWriter;

export const IFOOD_TRANSACTION_ID = 'd29b8e1a-5dae-4a67-8c23-9eafb0c1d2e9';
export const SHELL_TRANSACTION_ID = 'e3ac9f2b-6ebf-4b78-9d34-afb0c1d2e3fa';

function aSyncRun(overrides: Partial<SyncRun> = {}): SyncRun {
  return {
    startedAt: new Date('2026-12-21T10:00:00.000Z'),
    finishedAt: new Date('2026-12-21T10:01:30.000Z'),
    createdTransactionIds: [],
    updated: 0,
    ...overrides,
  };
}

/** The repository must accept the two transaction ids above as stored purchases. */
export function describeSyncRunRepositoryContract(
  createRepository: () => Promise<SyncRunRepository>,
): void {
  let repository: SyncRunRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('has no sync run before the first sync', async () => {
    expect(await repository.findLatest()).toBeNull();
  });

  it('keeps the purchases a sync created', async () => {
    const run = aSyncRun({
      createdTransactionIds: [IFOOD_TRANSACTION_ID, SHELL_TRANSACTION_ID],
      updated: 3,
    });

    await repository.save(run);

    const latest = await repository.findLatest();
    expect(latest).toEqual({ ...run, createdTransactionIds: expect.any(Array) });
    expect([...(latest?.createdTransactionIds ?? [])].sort()).toEqual(
      [IFOOD_TRANSACTION_ID, SHELL_TRANSACTION_ID].sort(),
    );
  });

  it('finds the sync that finished last', async () => {
    const yesterday = aSyncRun({
      startedAt: new Date('2026-12-20T10:00:00.000Z'),
      finishedAt: new Date('2026-12-20T10:01:00.000Z'),
      createdTransactionIds: [SHELL_TRANSACTION_ID],
    });
    const today = aSyncRun({ createdTransactionIds: [IFOOD_TRANSACTION_ID] });

    await repository.save(today);
    await repository.save(yesterday);

    expect(await repository.findLatest()).toEqual(today);
  });
}
