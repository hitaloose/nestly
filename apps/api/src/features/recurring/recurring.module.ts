import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { CategoriesModule } from '../categories/categories.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { AdjustRecurringValueUseCase } from './application/adjust-recurring-value.use-case';
import { CreateRecurringExpenseUseCase } from './application/create-recurring-expense.use-case';
import { EndRecurringExpenseUseCase } from './application/end-recurring-expense.use-case';
import { EntryWithExpenseLoader } from './application/entry-with-expense-loader';
import { LinkEntryPaymentUseCase } from './application/link-entry-payment.use-case';
import { LinkablePurchaseFinder } from './application/linkable-purchase-finder';
import { ListBillPaymentsUseCase } from './application/list-bill-payments.use-case';
import { ListMonthBillPaymentsUseCase } from './application/list-month-bill-payments.use-case';
import { ListMonthlyEntriesUseCase } from './application/list-monthly-entries.use-case';
import { ListPaymentCandidatesUseCase } from './application/list-payment-candidates.use-case';
import { ListRecurringExpensesUseCase } from './application/list-recurring-expenses.use-case';
import { MonthEntriesProvider } from './application/month-entries-provider';
import { MonthlyBillAssembler } from './application/monthly-bill-assembler';
import { MonthlyEntryFactory } from './application/monthly-entry-factory';
import { MonthlyEntryGenerator } from './application/monthly-entry-generator';
import { MONTHLY_ENTRY_READER } from './application/ports/monthly-entry.reader';
import { MONTHLY_ENTRY_WRITER } from './application/ports/monthly-entry.writer';
import { PAYMENT_PURCHASE_READER } from './application/ports/payment-purchase.reader';
import { RECURRING_EXPENSE_READER } from './application/ports/recurring-expense.reader';
import { RECURRING_EXPENSE_WRITER } from './application/ports/recurring-expense.writer';
import { RecurringOverviewBuilder } from './application/recurring-overview-builder';
import { ReopenMonthlyEntryUseCase } from './application/reopen-monthly-entry.use-case';
import { SettleMonthlyEntryUseCase } from './application/settle-monthly-entry.use-case';
import { UnlinkEntryPaymentUseCase } from './application/unlink-entry-payment.use-case';
import { UpdateRecurringExpenseUseCase } from './application/update-recurring-expense.use-case';
import { TransactionsPaymentPurchaseReader } from './infrastructure/transactions/transactions-payment-purchase.reader';
import { MonthlyEntryOrmEntity } from './infrastructure/typeorm/monthly-entry.orm-entity';
import { RecurringExpenseOrmEntity } from './infrastructure/typeorm/recurring-expense.orm-entity';
import { RecurringValueVersionOrmEntity } from './infrastructure/typeorm/recurring-value-version.orm-entity';
import { TypeormMonthlyEntryRepository } from './infrastructure/typeorm/typeorm-monthly-entry.repository';
import { TypeormRecurringExpenseRepository } from './infrastructure/typeorm/typeorm-recurring-expense.repository';
import { BillPaymentsController } from './presentation/bill-payments.controller';
import { MonthlyEntriesController } from './presentation/monthly-entries.controller';
import { MonthlyEntryPaymentController } from './presentation/monthly-entry-payment.controller';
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
    TransactionsModule,
  ],
  controllers: [
    RecurringExpensesController,
    RecurringExpenseLifecycleController,
    MonthlyEntriesController,
    MonthlyEntryPaymentController,
    BillPaymentsController,
  ],
  providers: [
    TypeormRecurringExpenseRepository,
    TypeormMonthlyEntryRepository,
    { provide: RECURRING_EXPENSE_READER, useExisting: TypeormRecurringExpenseRepository },
    { provide: RECURRING_EXPENSE_WRITER, useExisting: TypeormRecurringExpenseRepository },
    { provide: MONTHLY_ENTRY_READER, useExisting: TypeormMonthlyEntryRepository },
    { provide: MONTHLY_ENTRY_WRITER, useExisting: TypeormMonthlyEntryRepository },
    { provide: PAYMENT_PURCHASE_READER, useClass: TransactionsPaymentPurchaseReader },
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
    MonthlyBillAssembler,
    ListMonthlyEntriesUseCase,
    SettleMonthlyEntryUseCase,
    ReopenMonthlyEntryUseCase,
    EntryWithExpenseLoader,
    LinkablePurchaseFinder,
    ListPaymentCandidatesUseCase,
    LinkEntryPaymentUseCase,
    UnlinkEntryPaymentUseCase,
    ListBillPaymentsUseCase,
    ListMonthBillPaymentsUseCase,
  ],
  exports: [ListMonthlyEntriesUseCase, ListBillPaymentsUseCase],
})
export class RecurringModule {}
