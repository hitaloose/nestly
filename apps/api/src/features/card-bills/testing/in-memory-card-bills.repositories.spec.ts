import { InMemoryAccountRepository } from '../../transactions/testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../../transactions/testing/in-memory-transaction.repository';
import { describeCardBillsRepositoriesContract } from './card-bills-repositories.contract';
import {
  InMemoryBillAssignmentRepository,
  InMemoryBillingCycleRepository,
  InMemoryCardBillRepository,
  InMemoryInstallmentPlanRepository,
} from './in-memory-card-bills.repositories';

describe('In-memory card bills repositories', () => {
  describeCardBillsRepositoriesContract(async () => ({
    cycles: new InMemoryBillingCycleRepository(),
    bills: new InMemoryCardBillRepository(),
    assignments: new InMemoryBillAssignmentRepository(),
    plans: new InMemoryInstallmentPlanRepository(),
    accounts: new InMemoryAccountRepository(),
    transactions: new InMemoryTransactionRepository(),
  }));
});
