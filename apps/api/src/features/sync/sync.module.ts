import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PluggyClient } from 'pluggy-sdk';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { Environment } from '../../shared/infrastructure/config/environment';
import { CardBillsModule } from '../card-bills/card-bills.module';
import { ClassificationModule } from '../classification/classification.module';
import { DailyReportModule } from '../daily-report/daily-report.module';
import { DailyReportOnScheduledSync } from '../daily-report/infrastructure/sync/daily-report-on-scheduled-sync';
import { BackgroundClassificationTrigger } from '../classification/infrastructure/sync/background-classification-trigger';
import { RecurringModule } from '../recurring/recurring.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { AllItemsSynchronizer } from './application/all-items-synchronizer';
import { BankDataImporter } from './application/bank-data-importer';
import { ConnectionRecorder } from './application/connection-recorder';
import { GetSyncScheduleUseCase } from './application/get-sync-schedule.use-case';
import { ItemSynchronizer } from './application/item-synchronizer';
import { BANK_DATA_SOURCE } from './application/ports/bank-data-source';
import { CARD_CHARGE_LINKER } from './application/ports/card-charge-linker';
import { SCHEDULED_SYNC_LISTENER } from './application/ports/scheduled-sync-listener';
import { SYNC_COMPLETED_LISTENER } from './application/ports/sync-completed-listener';
import { SYNC_CONFIG, SyncConfig } from './application/ports/sync-config';
import { SYNC_JOB_SCHEDULER } from './application/ports/sync-job-scheduler';
import { SYNC_SCHEDULE_READER } from './application/ports/sync-schedule.reader';
import { SYNC_SCHEDULE_WRITER } from './application/ports/sync-schedule.writer';
import { RecordedSyncRunner } from './application/recorded-sync-runner';
import { StartSyncScheduleUseCase } from './application/start-sync-schedule.use-case';
import { SyncConnectionsUseCase } from './application/sync-connections.use-case';
import { UpdateSyncScheduleUseCase } from './application/update-sync-schedule.use-case';
import {
  PLUGGY_API,
  PluggyApi,
  PluggyBankDataSource,
} from './infrastructure/pluggy/pluggy-bank-data-source';
import { RecurringCardChargeLinker } from './infrastructure/recurring/recurring-card-charge-linker';
import { CronSyncJobScheduler } from './infrastructure/schedule/cron-sync-job-scheduler';
import { SyncScheduleOrmEntity } from './infrastructure/typeorm/sync-schedule.orm-entity';
import { TypeormSyncScheduleRepository } from './infrastructure/typeorm/typeorm-sync-schedule.repository';
import { SyncScheduleController } from './presentation/sync-schedule.controller';
import { SyncController } from './presentation/sync.controller';
import { SyncHistoryModule } from './sync-history.module';

type Config = ConfigService<Environment, true>;

@Module({
  imports: [
    TypeOrmModule.forFeature([SyncScheduleOrmEntity]),
    SyncHistoryModule,
    TransactionsModule,
    CardBillsModule,
    ClassificationModule,
    RecurringModule,
    DailyReportModule,
  ],
  controllers: [SyncController, SyncScheduleController],
  providers: [
    TypeormSyncScheduleRepository,
    { provide: SYNC_SCHEDULE_READER, useExisting: TypeormSyncScheduleRepository },
    { provide: SYNC_SCHEDULE_WRITER, useExisting: TypeormSyncScheduleRepository },
    { provide: CLOCK, useClass: SystemClock },
    {
      provide: SYNC_CONFIG,
      inject: [ConfigService],
      useFactory: (config: Config): SyncConfig => ({
        items: config.get('PLUGGY_ITEM_IDS', { infer: true }),
      }),
    },
    {
      provide: PLUGGY_API,
      inject: [ConfigService],
      useFactory: (config: Config): PluggyApi =>
        new PluggyClient({
          clientId: config.get('PLUGGY_CLIENT_ID', { infer: true }),
          clientSecret: config.get('PLUGGY_CLIENT_SECRET', { infer: true }),
        }),
    },
    { provide: BANK_DATA_SOURCE, useClass: PluggyBankDataSource },
    { provide: SYNC_JOB_SCHEDULER, useClass: CronSyncJobScheduler },
    { provide: CARD_CHARGE_LINKER, useClass: RecurringCardChargeLinker },
    { provide: SYNC_COMPLETED_LISTENER, useExisting: BackgroundClassificationTrigger },
    { provide: SCHEDULED_SYNC_LISTENER, useExisting: DailyReportOnScheduledSync },
    BankDataImporter,
    ItemSynchronizer,
    ConnectionRecorder,
    AllItemsSynchronizer,
    RecordedSyncRunner,
    SyncConnectionsUseCase,
    GetSyncScheduleUseCase,
    UpdateSyncScheduleUseCase,
    StartSyncScheduleUseCase,
  ],
})
export class SyncModule implements OnApplicationBootstrap {
  constructor(private readonly startSyncSchedule: StartSyncScheduleUseCase) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.startSyncSchedule.execute();
  }
}
