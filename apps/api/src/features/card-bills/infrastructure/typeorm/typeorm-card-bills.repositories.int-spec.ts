import { DataSource } from 'typeorm';
import {
  PostgresTestDatabase,
  startPostgresTestDatabase,
} from '../../../../shared/testing/postgres-test-database';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { TypeormAccountRepository } from '../../../transactions/infrastructure/typeorm/typeorm-account.repository';
import { TypeormTransactionRepository } from '../../../transactions/infrastructure/typeorm/typeorm-transaction.repository';
import { describeCardBillsRepositoriesContract } from '../../testing/card-bills-repositories.contract';
import { BillAssignmentOrmEntity } from './bill-assignment.orm-entity';
import { BillingCycleOrmEntity } from './billing-cycle.orm-entity';
import { CardBillOrmEntity } from './card-bill.orm-entity';
import { InstallmentPlanTransactionOrmEntity } from './installment-plan-transaction.orm-entity';
import { InstallmentPlanOrmEntity } from './installment-plan.orm-entity';
import {
  TypeormBillAssignmentRepository,
  TypeormBillingCycleRepository,
  TypeormCardBillRepository,
  TypeormInstallmentPlanRepository,
} from './typeorm-card-bills.repositories';

describe('TypeORM card bills repositories (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase([
      CategoryOrmEntity,
      AccountOrmEntity,
      TransactionOrmEntity,
      BillingCycleOrmEntity,
      CardBillOrmEntity,
      BillAssignmentOrmEntity,
      InstallmentPlanOrmEntity,
      InstallmentPlanTransactionOrmEntity,
    ]);
    dataSource = database.dataSource;
  });

  afterAll(async () => {
    await database?.stop();
  });

  describeCardBillsRepositoriesContract(async () => {
    await dataSource.query(
      `TRUNCATE TABLE "installment_plan_transaction", "installment_plan", "card_bill_transaction",
         "card_bill", "card_billing_cycle", "transaction", "account" CASCADE`,
    );
    return {
      cycles: new TypeormBillingCycleRepository(dataSource.getRepository(BillingCycleOrmEntity)),
      bills: new TypeormCardBillRepository(dataSource.getRepository(CardBillOrmEntity)),
      assignments: new TypeormBillAssignmentRepository(
        dataSource.getRepository(BillAssignmentOrmEntity),
      ),
      plans: new TypeormInstallmentPlanRepository(
        dataSource.getRepository(InstallmentPlanOrmEntity),
        dataSource,
      ),
      accounts: new TypeormAccountRepository(dataSource.getRepository(AccountOrmEntity)),
      transactions: new TypeormTransactionRepository(
        dataSource.getRepository(TransactionOrmEntity),
      ),
    };
  });
});
