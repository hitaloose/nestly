import { Module } from '@nestjs/common';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { BudgetModule } from '../budget/budget.module';
import { CardBillsModule } from '../card-bills/card-bills.module';
import { RecurringModule } from '../recurring/recurring.module';
import { GetForecastUseCase } from './application/get-forecast.use-case';
import { MonthForecastSourcesCollector } from './application/month-forecast-sources-collector';
import { BILL_PAYMENT_READER } from './application/ports/bill-payment.reader';
import { FORECAST_CARD_BILL_READER } from './application/ports/forecast-card-bill.reader';
import { FORECAST_RECURRING_READER } from './application/ports/forecast-recurring.reader';
import { PLANNED_BUDGET_READER } from './application/ports/planned-budget.reader';
import { BudgetPlannedReader } from './infrastructure/budget/budget-planned-reader';
import { CardBillsForecastReader } from './infrastructure/card-bills/card-bills-forecast-reader';
import {
  RecurringBillPaymentReader,
  RecurringForecastReader,
} from './infrastructure/recurring/recurring-forecast-readers';
import { ForecastController } from './presentation/forecast.controller';

@Module({
  imports: [CardBillsModule, RecurringModule, BudgetModule],
  controllers: [ForecastController],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: FORECAST_CARD_BILL_READER, useClass: CardBillsForecastReader },
    { provide: FORECAST_RECURRING_READER, useClass: RecurringForecastReader },
    { provide: BILL_PAYMENT_READER, useClass: RecurringBillPaymentReader },
    { provide: PLANNED_BUDGET_READER, useClass: BudgetPlannedReader },
    MonthForecastSourcesCollector,
    GetForecastUseCase,
  ],
  exports: [GetForecastUseCase],
})
export class ForecastModule {}
