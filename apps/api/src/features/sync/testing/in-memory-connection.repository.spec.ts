import { describeConnectionRepositoryContract } from './connection-repository.contract';
import { InMemoryConnectionRepository } from './in-memory-connection.repository';

describe('InMemoryConnectionRepository', () => {
  describeConnectionRepositoryContract(async () => new InMemoryConnectionRepository());
});
