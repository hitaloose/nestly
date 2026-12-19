import { DataSource } from 'typeorm';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { TypeormCategoryRepository } from '../../../categories/infrastructure/typeorm/typeorm-category.repository';
import {
  PostgresTestDatabase,
  startPostgresTestDatabase,
} from '../../../../shared/testing/postgres-test-database';
import { describeAccountRepositoryContract } from '../../testing/account-repository.contract';
import { describeTransactionRepositoryContract } from '../../testing/transaction-repository.contract';
import { AccountOrmEntity } from './account.orm-entity';
import { TransactionOrmEntity } from './transaction.orm-entity';
import { TypeormAccountRepository } from './typeorm-account.repository';
import { TypeormTransactionRepository } from './typeorm-transaction.repository';

describe('TypeORM transaction and account repositories (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase([
      CategoryOrmEntity,
      AccountOrmEntity,
      TransactionOrmEntity,
    ]);
    dataSource = database.dataSource;
  });

  afterAll(async () => {
    await database?.stop();
  });

  async function emptyTables(): Promise<void> {
    await dataSource.query('TRUNCATE TABLE "transaction", "account", "category" CASCADE');
  }

  function accountRepository(): TypeormAccountRepository {
    return new TypeormAccountRepository(dataSource.getRepository(AccountOrmEntity));
  }

  describe('TypeormAccountRepository', () => {
    describeAccountRepositoryContract(async () => {
      await emptyTables();
      return accountRepository();
    });
  });

  describe('TypeormTransactionRepository', () => {
    describeTransactionRepositoryContract(async () => {
      await emptyTables();
      return {
        transactions: new TypeormTransactionRepository(
          dataSource.getRepository(TransactionOrmEntity),
        ),
        accounts: accountRepository(),
        categories: new TypeormCategoryRepository(dataSource.getRepository(CategoryOrmEntity)),
      };
    });
  });

  it('enforces unique Pluggy transaction ids in the database', async () => {
    await emptyTables();
    await dataSource.query(
      `INSERT INTO account (id, pluggy_account_id, institution, kind, name)
       VALUES ('3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f601', 'pluggy-card', 'Nubank', 'credit_card', 'Cartão')`,
    );
    const insert = (id: string) =>
      dataSource.query(
        `INSERT INTO "transaction"
           (id, pluggy_transaction_id, account_id, description, merchant_key, amount_cents,
            occurred_on, pluggy_status, classification_status)
         VALUES ($1, 'pluggy-tx', '3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f601', 'Compra', 'compra', 100,
                 '2026-12-17', 'posted', 'unclassified')`,
        [id],
      );
    await insert('5b3e4d6c-7f80-4192-acb3-d4e5f6071823');

    await expect(insert('6c4f5e7d-8091-42a3-bdc4-e5f607182934')).rejects.toThrow();
  });
});
