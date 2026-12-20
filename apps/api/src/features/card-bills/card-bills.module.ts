import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { TransactionsModule } from '../transactions/transactions.module';
import { CardBillPlacer } from './application/card-bill-placer';
import { CardBillingRecorder } from './application/card-billing-recorder';
import { CardCycleKeeper } from './application/card-cycle-keeper';
import { CardForecastCollector } from './application/card-forecast-collector';
import { GetMonthCardBillsUseCase } from './application/get-month-card-bills.use-case';
import { MonthCardBillsCollector } from './application/month-card-bills-collector';
import { StoredBillsCollector } from './application/stored-bills-collector';
import { InstallmentRecorder } from './application/installment-recorder';
import {
  BILL_ASSIGNMENT_READER,
  BILL_ASSIGNMENT_WRITER,
} from './application/ports/bill-assignment.repository';
import {
  BILLING_CYCLE_READER,
  BILLING_CYCLE_WRITER,
} from './application/ports/billing-cycle.repository';
import { CARD_ACCOUNT_READER } from './application/ports/card-account.reader';
import { CARD_BILL_READER, CARD_BILL_WRITER } from './application/ports/card-bill.repository';
import { CARD_PURCHASE_READER } from './application/ports/card-purchase.reader';
import {
  INSTALLMENT_PLAN_READER,
  INSTALLMENT_PLAN_WRITER,
} from './application/ports/installment-plan.repository';
import { RecordCardBillingUseCase } from './application/record-card-billing.use-case';
import {
  TransactionsCardAccountReader,
  TransactionsCardPurchaseReader,
} from './infrastructure/transactions/transactions-card-readers';
import { BillAssignmentOrmEntity } from './infrastructure/typeorm/bill-assignment.orm-entity';
import { BillingCycleOrmEntity } from './infrastructure/typeorm/billing-cycle.orm-entity';
import { CardBillOrmEntity } from './infrastructure/typeorm/card-bill.orm-entity';
import { InstallmentPlanTransactionOrmEntity } from './infrastructure/typeorm/installment-plan-transaction.orm-entity';
import { InstallmentPlanOrmEntity } from './infrastructure/typeorm/installment-plan.orm-entity';
import {
  TypeormBillAssignmentRepository,
  TypeormBillingCycleRepository,
  TypeormCardBillRepository,
  TypeormInstallmentPlanRepository,
} from './infrastructure/typeorm/typeorm-card-bills.repositories';
import { CardBillsController } from './presentation/card-bills.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BillingCycleOrmEntity,
      CardBillOrmEntity,
      BillAssignmentOrmEntity,
      InstallmentPlanOrmEntity,
      InstallmentPlanTransactionOrmEntity,
    ]),
    TransactionsModule,
  ],
  controllers: [CardBillsController],
  providers: [
    TypeormBillingCycleRepository,
    TypeormCardBillRepository,
    TypeormBillAssignmentRepository,
    TypeormInstallmentPlanRepository,
    { provide: BILLING_CYCLE_READER, useExisting: TypeormBillingCycleRepository },
    { provide: BILLING_CYCLE_WRITER, useExisting: TypeormBillingCycleRepository },
    { provide: CARD_BILL_READER, useExisting: TypeormCardBillRepository },
    { provide: CARD_BILL_WRITER, useExisting: TypeormCardBillRepository },
    { provide: BILL_ASSIGNMENT_READER, useExisting: TypeormBillAssignmentRepository },
    { provide: BILL_ASSIGNMENT_WRITER, useExisting: TypeormBillAssignmentRepository },
    { provide: INSTALLMENT_PLAN_READER, useExisting: TypeormInstallmentPlanRepository },
    { provide: INSTALLMENT_PLAN_WRITER, useExisting: TypeormInstallmentPlanRepository },
    { provide: CARD_PURCHASE_READER, useClass: TransactionsCardPurchaseReader },
    { provide: CARD_ACCOUNT_READER, useClass: TransactionsCardAccountReader },
    CardCycleKeeper,
    CardBillPlacer,
    InstallmentRecorder,
    CardBillingRecorder,
    RecordCardBillingUseCase,
    { provide: CLOCK, useClass: SystemClock },
    StoredBillsCollector,
    CardForecastCollector,
    MonthCardBillsCollector,
    GetMonthCardBillsUseCase,
  ],
  exports: [RecordCardBillingUseCase, GetMonthCardBillsUseCase],
})
export class CardBillsModule {}
