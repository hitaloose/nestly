import { InMemorySyncRunRepository } from './in-memory-sync-run.repository';
import { describeSyncRunRepositoryContract } from './sync-run-repository.contract';

describe('InMemorySyncRunRepository', () => {
  describeSyncRunRepositoryContract(async () => new InMemorySyncRunRepository());
});
