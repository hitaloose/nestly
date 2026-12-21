import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { CategoriesModule } from '../categories/categories.module';
import { RecurringModule } from '../recurring/recurring.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { GetCategorySpendingUseCase } from './application/get-category-spending.use-case';
import { GetMonthBudgetUseCase } from './application/get-month-budget.use-case';
import { ListCurrentLimitsUseCase } from './application/list-current-limits.use-case';
import { MonthSpendingCollector } from './application/month-spending-collector';
import { CATEGORY_LIMIT_READER } from './application/ports/category-limit.reader';
import { CATEGORY_LIMIT_WRITER } from './application/ports/category-limit.writer';
import { SetCategoryLimitUseCase } from './application/set-category-limit.use-case';
import { CategoryLimitOrmEntity } from './infrastructure/typeorm/category-limit.orm-entity';
import { TypeormCategoryLimitRepository } from './infrastructure/typeorm/typeorm-category-limit.repository';
import { BudgetLimitsController } from './presentation/budget-limits.controller';
import { BudgetController } from './presentation/budget.controller';
import { CategorySpendingController } from './presentation/category-spending.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryLimitOrmEntity]),
    CategoriesModule,
    TransactionsModule,
    RecurringModule,
  ],
  controllers: [BudgetController, CategorySpendingController, BudgetLimitsController],
  providers: [
    TypeormCategoryLimitRepository,
    { provide: CATEGORY_LIMIT_READER, useExisting: TypeormCategoryLimitRepository },
    { provide: CATEGORY_LIMIT_WRITER, useExisting: TypeormCategoryLimitRepository },
    { provide: CLOCK, useClass: SystemClock },
    SetCategoryLimitUseCase,
    ListCurrentLimitsUseCase,
    MonthSpendingCollector,
    GetMonthBudgetUseCase,
    GetCategorySpendingUseCase,
  ],
  exports: [GetMonthBudgetUseCase],
})
export class BudgetModule {}
