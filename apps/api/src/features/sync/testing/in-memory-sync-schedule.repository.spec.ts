import { InMemorySyncScheduleRepository } from './in-memory-sync-schedule.repository';
import { describeSyncScheduleRepositoryContract } from './sync-schedule-repository.contract';

describe('InMemorySyncScheduleRepository', () => {
  describeSyncScheduleRepositoryContract(async () => new InMemorySyncScheduleRepository());
});
