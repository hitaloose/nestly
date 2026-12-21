import { DataSource } from 'typeorm';
import {
  PostgresTestDatabase,
  startPostgresTestDatabase,
} from '../../../../shared/testing/postgres-test-database';
import { describeConnectionRepositoryContract } from '../../testing/connection-repository.contract';
import {
  describeSyncRunRepositoryContract,
  IFOOD_TRANSACTION_ID,
  SHELL_TRANSACTION_ID,
} from '../../testing/sync-run-repository.contract';
import { describeSyncScheduleRepositoryContract } from '../../testing/sync-schedule-repository.contract';
import { CategoryOrmEntity } from '../../../categories/infrastructure/typeorm/category.orm-entity';
import { AccountOrmEntity } from '../../../transactions/infrastructure/typeorm/account.orm-entity';
import { TransactionOrmEntity } from '../../../transactions/infrastructure/typeorm/transaction.orm-entity';
import { ConnectionOrmEntity } from './connection.orm-entity';
import { SyncRunTransactionOrmEntity } from './sync-run-transaction.orm-entity';
import { SyncRunOrmEntity } from './sync-run.orm-entity';
import { SyncScheduleOrmEntity } from './sync-schedule.orm-entity';
import { TypeormConnectionRepository } from './typeorm-connection.repository';
import { TypeormSyncRunRepository } from './typeorm-sync-run.repository';
import { TypeormSyncScheduleRepository } from './typeorm-sync-schedule.repository';

const ENTITIES = [
  ConnectionOrmEntity,
  SyncScheduleOrmEntity,
  CategoryOrmEntity,
  AccountOrmEntity,
  TransactionOrmEntity,
  SyncRunOrmEntity,
  SyncRunTransactionOrmEntity,
];
const ACCOUNT_ID = '5b3e4d6c-7f80-4192-acb3-d4e5f6071823';

describe('TypeORM sync repositories (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase(ENTITIES);
    dataSource = database.dataSource;
  });

  afterAll(async () => {
    await database?.stop();
  });

  describe('TypeormConnectionRepository', () => {
    describeConnectionRepositoryContract(async () => {
      await dataSource.query('TRUNCATE TABLE pluggy_connection');
      return new TypeormConnectionRepository(dataSource.getRepository(ConnectionOrmEntity));
    });
  });

  describe('TypeormSyncScheduleRepository', () => {
    describeSyncScheduleRepositoryContract(async () => {
      await dataSource.query('TRUNCATE TABLE sync_schedule');
      return new TypeormSyncScheduleRepository(dataSource.getRepository(SyncScheduleOrmEntity));
    });
  });

  async function insertPurchases(): Promise<void> {
    await dataSource.query('TRUNCATE TABLE sync_run, account CASCADE');
    await dataSource.query(
      `INSERT INTO account (id, pluggy_account_id, institution, kind, name)
       VALUES ($1, 'pluggy-account', 'Nubank', 'credit_card', 'Ultravioleta')`,
      [ACCOUNT_ID],
    );
    for (const id of [IFOOD_TRANSACTION_ID, SHELL_TRANSACTION_ID]) {
      await dataSource.query(
        `INSERT INTO transaction
           (id, pluggy_transaction_id, account_id, description, merchant_key, amount_cents,
            occurred_on, pluggy_status, classification_status)
         VALUES ($1, $2, $3, 'iFood', 'ifood', 5490, '2026-12-20', 'pending', 'unclassified')`,
        [id, `pluggy-${id}`, ACCOUNT_ID],
      );
    }
  }

  describe('TypeormSyncRunRepository', () => {
    describeSyncRunRepositoryContract(async () => {
      await insertPurchases();
      return new TypeormSyncRunRepository(dataSource.getRepository(SyncRunOrmEntity));
    });
  });
});
