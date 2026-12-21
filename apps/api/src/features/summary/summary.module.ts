import { Module } from '@nestjs/common';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { BudgetModule } from '../budget/budget.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { GetTodaySummaryUseCase } from './application/get-today-summary.use-case';
import { SummaryController } from './presentation/summary.controller';

@Module({
  imports: [TransactionsModule, BudgetModule],
  controllers: [SummaryController],
  providers: [{ provide: CLOCK, useClass: SystemClock }, GetTodaySummaryUseCase],
  exports: [GetTodaySummaryUseCase],
})
export class SummaryModule {}
