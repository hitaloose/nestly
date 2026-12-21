import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Environment } from '../../shared/infrastructure/config/environment';
import { CategoriesModule } from '../categories/categories.module';
import { ForecastModule } from '../forecast/forecast.module';
import { SummaryModule } from '../summary/summary.module';
import { SyncHistoryModule } from '../sync/sync-history.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { BuildDailyReportUseCase } from './application/build-daily-report.use-case';
import { GetDailyReportStatusUseCase } from './application/get-daily-report-status.use-case';
import { FORECAST_MONTHS_READER } from './application/ports/forecast-months.reader';
import { MONTH_LIMITS_READER } from './application/ports/month-limits.reader';
import { REPORT_CHANNEL } from './application/ports/report-channel';
import { SYNCED_PURCHASES_READER } from './application/ports/synced-purchases.reader';
import { SendDailyReportUseCase } from './application/send-daily-report.use-case';
import { ForecastNextMonthsReader } from './infrastructure/forecast/forecast-months.reader';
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
  imports: [SyncHistoryModule, TransactionsModule, CategoriesModule, SummaryModule, ForecastModule],
  controllers: [DailyReportController],
  providers: [
    {
      provide: TELEGRAM_MESSAGE_SENDER,
      inject: [ConfigService],
      useFactory: (config: Config): TelegramMessageSender | null => {
        const botToken = config.get('TELEGRAM_BOT_TOKEN', { infer: true });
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
    BuildDailyReportUseCase,
    SendDailyReportUseCase,
    GetDailyReportStatusUseCase,
  ],
})
export class DailyReportModule {}
