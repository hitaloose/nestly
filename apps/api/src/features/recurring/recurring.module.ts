import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { CategoriesModule } from '../categories/categories.module';
import { AdjustRecurringValueUseCase } from './application/adjust-recurring-value.use-case';
import { CreateRecurringExpenseUseCase } from './application/create-recurring-expense.use-case';
import { EndRecurringExpenseUseCase } from './application/end-recurring-expense.use-case';
import { ListMonthlyEntriesUseCase } from './application/list-monthly-entries.use-case';
import { ListRecurringExpensesUseCase } from './application/list-recurring-expenses.use-case';
import { MonthEntriesProvider } from './application/month-entries-provider';
import { MonthlyEntryFactory } from './application/monthly-entry-factory';
import { MonthlyEntryGenerator } from './application/monthly-entry-generator';
import { MONTHLY_ENTRY_READER } from './application/ports/monthly-entry.reader';
import { MONTHLY_ENTRY_WRITER } from './application/ports/monthly-entry.writer';
import { RECURRING_EXPENSE_READER } from './application/ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER } from './application/ports/recurring-expense.writer';
import { RecurringOverviewBuilder } from './application/recurring-overview-builder';
import { ReopenMonthlyEntryUseCase } from './application/reopen-monthly-entry.use-case';
import { SettleMonthlyEntryUseCase } from './application/settle-monthly-entry.use-case';
import { UpdateRecurringExpenseUseCase } from './application/update-recurring-expense.use-case';
import { MonthlyEntryOrmEntity } from './infrastructure/typeorm/monthly-entry.orm-entity';
import { RecurringExpenseOrmEntity } from './infrastructure/typeorm/recurring-expense.orm-entity';
import { RecurringValueVersionOrmEntity } from './infrastructure/typeorm/recurring-value-version.orm-entity';
import { TypeormMonthlyEntryRepository } from './infrastructure/typeorm/typeorm-monthly-entry.repository';
import { TypeormRecurringExpenseRepository } from './infrastructure/typeorm/typeorm-recurring-expense.repository';
import { MonthlyEntriesController } from './presentation/monthly-entries.controller';
import { RecurringExpenseLifecycleController } from './presentation/recurring-expense-lifecycle.controller';
import { RecurringExpensesController } from './presentation/recurring-expenses.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RecurringExpenseOrmEntity,
      RecurringValueVersionOrmEntity,
      MonthlyEntryOrmEntity,
    ]),
    CategoriesModule,
  ],
  controllers: [
    RecurringExpensesController,
    RecurringExpenseLifecycleController,
    MonthlyEntriesController,
  ],
  providers: [
    TypeormRecurringExpenseRepository,
    TypeormMonthlyEntryRepository,
    { provide: RECURRING_EXPENSE_READER, useExisting: TypeormRecurringExpenseRepository },
    { provide: RECURRING_EXPENSE_WRITER, useExisting: TypeormRecurringExpenseRepository },
    { provide: MONTHLY_ENTRY_READER, useExisting: TypeormMonthlyEntryRepository },
    { provide: MONTHLY_ENTRY_WRITER, useExisting: TypeormMonthlyEntryRepository },
    { provide: CLOCK, useClass: SystemClock },
    CreateRecurringExpenseUseCase,
    UpdateRecurringExpenseUseCase,
    AdjustRecurringValueUseCase,
    EndRecurringExpenseUseCase,
    RecurringOverviewBuilder,
    ListRecurringExpensesUseCase,
    MonthlyEntryFactory,
    MonthlyEntryGenerator,
    MonthEntriesProvider,
    ListMonthlyEntriesUseCase,
    SettleMonthlyEntryUseCase,
    ReopenMonthlyEntryUseCase,
  ],
})
export class RecurringModule {}
