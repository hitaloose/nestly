import { InMemoryMonthlyEntryRepository } from './in-memory-monthly-entry.repository';
import { describeMonthlyEntryRepositoryContract } from './monthly-entry-repository.contract';

describe('InMemoryMonthlyEntryRepository', () => {
  describeMonthlyEntryRepositoryContract(async () => new InMemoryMonthlyEntryRepository());
});
