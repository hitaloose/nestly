import { InMemoryRecurringExpenseRepository } from './in-memory-recurring-expense.repository';
import { describeRecurringExpenseRepositoryContract } from './recurring-expense-repository.contract';

describe('InMemoryRecurringExpenseRepository', () => {
  describeRecurringExpenseRepositoryContract(async () => new InMemoryRecurringExpenseRepository());
});
