import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GetLastSyncRunUseCase } from './application/get-last-sync-run.use-case';
import { ListConnectionsUseCase } from './application/list-connections.use-case';
import { CONNECTION_READER } from './application/ports/connection.reader';
import { CONNECTION_WRITER } from './application/ports/connection.writer';
import { SYNC_RUN_READER } from './application/ports/sync-run.reader';
import { SYNC_RUN_WRITER } from './application/ports/sync-run.writer';
import { ConnectionOrmEntity } from './infrastructure/typeorm/connection.orm-entity';
import { SyncRunTransactionOrmEntity } from './infrastructure/typeorm/sync-run-transaction.orm-entity';
import { SyncRunOrmEntity } from './infrastructure/typeorm/sync-run.orm-entity';
import { TypeormConnectionRepository } from './infrastructure/typeorm/typeorm-connection.repository';
import { TypeormSyncRunRepository } from './infrastructure/typeorm/typeorm-sync-run.repository';

/**
 * What past syncs left behind: the connections and the purchases of each sync. Apart from the
 * SyncModule, so features the sync notifies can read it without importing the sync back.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([ConnectionOrmEntity, SyncRunOrmEntity, SyncRunTransactionOrmEntity]),
  ],
  providers: [
    TypeormConnectionRepository,
    TypeormSyncRunRepository,
    { provide: CONNECTION_READER, useExisting: TypeormConnectionRepository },
    { provide: CONNECTION_WRITER, useExisting: TypeormConnectionRepository },
    { provide: SYNC_RUN_READER, useExisting: TypeormSyncRunRepository },
    { provide: SYNC_RUN_WRITER, useExisting: TypeormSyncRunRepository },
    ListConnectionsUseCase,
    GetLastSyncRunUseCase,
  ],
  exports: [
    CONNECTION_READER,
    CONNECTION_WRITER,
    SYNC_RUN_WRITER,
    ListConnectionsUseCase,
    GetLastSyncRunUseCase,
  ],
})
export class SyncHistoryModule {}
