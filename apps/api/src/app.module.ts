import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { BudgetModule } from './features/budget/budget.module';
import { CardBillsModule } from './features/card-bills/card-bills.module';
import { CategoriesModule } from './features/categories/categories.module';
import { ClassificationModule } from './features/classification/classification.module';
import { DailyReportModule } from './features/daily-report/daily-report.module';
import { ForecastModule } from './features/forecast/forecast.module';
import { RecurringModule } from './features/recurring/recurring.module';
import { SummaryModule } from './features/summary/summary.module';
import { SyncModule } from './features/sync/sync.module';
import { TransactionsModule } from './features/transactions/transactions.module';
import { validateEnvironment } from './shared/infrastructure/config/environment';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { HealthController } from './shared/presentation/health.controller';

const WEB_BUILD_PATH = join(__dirname, '..', '..', 'web', 'dist');
// One .env at the monorepo root; variables already set in the process win over it.
const ROOT_ENV_FILE = join(__dirname, '..', '..', '..', '.env');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ROOT_ENV_FILE,
      validate: validateEnvironment,
    }),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({ rootPath: WEB_BUILD_PATH, exclude: ['/api/{*path}'] }),
    DatabaseModule,
    CategoriesModule,
    TransactionsModule,
    ClassificationModule,
    RecurringModule,
    BudgetModule,
    SummaryModule,
    CardBillsModule,
    ForecastModule,
    SyncModule,
    DailyReportModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
