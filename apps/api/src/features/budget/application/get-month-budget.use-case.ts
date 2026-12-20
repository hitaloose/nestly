import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { limitsInForceByCategory } from '../domain/category-limit';
import { buildMonthBudget, MonthBudget } from '../domain/month-budget';
import { MonthSpendingCollector } from './month-spending-collector';
import { CATEGORY_LIMIT_READER, CategoryLimitReader } from './ports/category-limit.reader';

@Injectable()
export class GetMonthBudgetUseCase {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    @Inject(CATEGORY_LIMIT_READER) private readonly limits: CategoryLimitReader,
    private readonly spendingCollector: MonthSpendingCollector,
  ) {}

  async execute(month: YearMonth): Promise<MonthBudget<Category>> {
    return buildMonthBudget({
      categories: await this.listCategories.execute(),
      limits: limitsInForceByCategory(await this.limits.findAll(), month),
      spending: await this.spendingCollector.collect(month),
    });
  }
}
