import { describeAccountRepositoryContract } from './account-repository.contract';
import { InMemoryAccountRepository } from './in-memory-account.repository';

describe('InMemoryAccountRepository', () => {
  describeAccountRepositoryContract(async () => new InMemoryAccountRepository());
});
