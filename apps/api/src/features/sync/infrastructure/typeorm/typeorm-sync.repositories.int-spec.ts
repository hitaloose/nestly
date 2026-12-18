import { DataSource } from 'typeorm';
import {
  PostgresTestDatabase,
  startPostgresTestDatabase,
} from '../../../../shared/testing/postgres-test-database';
import { describeConnectionRepositoryContract } from '../../testing/connection-repository.contract';
import { describeSyncScheduleRepositoryContract } from '../../testing/sync-schedule-repository.contract';
import { ConnectionOrmEntity } from './connection.orm-entity';
import { SyncScheduleOrmEntity } from './sync-schedule.orm-entity';
import { TypeormConnectionRepository } from './typeorm-connection.repository';
import { TypeormSyncScheduleRepository } from './typeorm-sync-schedule.repository';

describe('TypeORM sync repositories (integration)', () => {
  let database: PostgresTestDatabase;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startPostgresTestDatabase([ConnectionOrmEntity, SyncScheduleOrmEntity]);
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
});
