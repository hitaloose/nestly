import { InMemoryAccountRepository } from './in-memory-account.repository';
import { InMemoryTransactionRepository } from './in-memory-transaction.repository';
import { describeTransactionRepositoryContract } from './transaction-repository.contract';

describe('InMemoryTransactionRepository', () => {
  describeTransactionRepositoryContract(async () => ({
    transactions: new InMemoryTransactionRepository(),
    accounts: new InMemoryAccountRepository(),
  }));
});
