import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Environment } from '../../shared/infrastructure/config/environment';
import { CategoriesModule } from '../categories/categories.module';
import { ClassificationModule } from '../classification/classification.module';
import { ForecastModule } from '../forecast/forecast.module';
import { SummaryModule } from '../summary/summary.module';
import { SyncHistoryModule } from '../sync/sync-history.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { CONNECTIONS_NEEDING_ATTENTION_READER } from './application/ports/connections-needing-attention.reader';
import { BuildDailyReportUseCase } from './application/build-daily-report.use-case';
import { GetDailyReportStatusUseCase } from './application/get-daily-report-status.use-case';
import { FORECAST_MONTHS_READER } from './application/ports/forecast-months.reader';
import { MONTH_LIMITS_READER } from './application/ports/month-limits.reader';
import { REPORT_CHANNEL } from './application/ports/report-channel';
import { SYNCED_PURCHASES_READER } from './application/ports/synced-purchases.reader';
import { SendDailyReportAfterSyncUseCase } from './application/send-daily-report-after-sync.use-case';
import { SendDailyReportUseCase } from './application/send-daily-report.use-case';
import { SendSyncFailureAlertUseCase } from './application/send-sync-failure-alert.use-case';
import { ForecastNextMonthsReader } from './infrastructure/forecast/forecast-months.reader';
import { DailyReportOnScheduledSync } from './infrastructure/sync/daily-report-on-scheduled-sync';
import { SyncHistoryConnectionsReader } from './infrastructure/sync/sync-history-connections.reader';
import { SummaryMonthLimitsReader } from './infrastructure/summary/summary-month-limits.reader';
import {
  TELEGRAM_MESSAGE_SENDER,
  TelegramBotApi,
  TelegramMessageSender,
} from './infrastructure/telegram/telegram-bot-api';
import { TelegramReportChannel } from './infrastructure/telegram/telegram-report-channel';
import { TransactionsSyncedPurchasesReader } from './infrastructure/transactions/transactions-synced-purchases.reader';
import { DailyReportController } from './presentation/daily-report.controller';

type Config = ConfigService<Environment, true>;

@Module({
  imports: [
    SyncHistoryModule,
    TransactionsModule,
    CategoriesModule,
    SummaryModule,
    ForecastModule,
    ClassificationModule,
  ],
  controllers: [DailyReportController],
  providers: [
    {
      provide: TELEGRAM_MESSAGE_SENDER,
      inject: [ConfigService],
      useFactory: (config: Config): TelegramMessageSender | null => {
        const botToken = config.get('TELEGRAM_NESTLY_BOT_TOKEN', { infer: true });
        return botToken ? new TelegramBotApi(botToken, fetch) : null;
      },
    },
    {
      provide: REPORT_CHANNEL,
      inject: [ConfigService, TELEGRAM_MESSAGE_SENDER],
      useFactory: (config: Config, sender: TelegramMessageSender | null) =>
        new TelegramReportChannel(config.get('TELEGRAM_CHAT_IDS', { infer: true }), sender),
    },
    { provide: SYNCED_PURCHASES_READER, useClass: TransactionsSyncedPurchasesReader },
    { provide: MONTH_LIMITS_READER, useClass: SummaryMonthLimitsReader },
    { provide: FORECAST_MONTHS_READER, useClass: ForecastNextMonthsReader },
    { provide: CONNECTIONS_NEEDING_ATTENTION_READER, useClass: SyncHistoryConnectionsReader },
    BuildDailyReportUseCase,
    SendDailyReportUseCase,
    SendDailyReportAfterSyncUseCase,
    SendSyncFailureAlertUseCase,
    GetDailyReportStatusUseCase,
    DailyReportOnScheduledSync,
  ],
  exports: [DailyReportOnScheduledSync],
})
export class DailyReportModule {}
