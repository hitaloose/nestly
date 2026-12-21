import { Inject, Injectable } from '@nestjs/common';
import { BudgetStatus, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import { CategoryNotFoundError } from '../../categories/domain/category-errors';
import { budgetStatusOf } from '../domain/budget-status';
import { limitsInForceByCategory } from '../domain/category-limit';
import {
  MonthSpendingCollector,
  MonthSpendingSources,
  toSpendingItems,
} from './month-spending-collector';
import { CATEGORY_LIMIT_READER, CategoryLimitReader } from './ports/category-limit.reader';

export interface CategorySpendingDetail extends MonthSpendingSources {
  month: YearMonth;
  /** null for the purchases still without a category. */
  category: Category | null;
  limit: Money | null;
  spent: Money;
  status: BudgetStatus | null;
}

/** The purchases and bills behind the total the budget shows for a category. */
@Injectable()
export class GetCategorySpendingUseCase {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    @Inject(CATEGORY_LIMIT_READER) private readonly limits: CategoryLimitReader,
    private readonly spendingCollector: MonthSpendingCollector,
  ) {}

  /** A null category stands for the purchases still without one. */
  async execute(categoryId: string | null, month: YearMonth): Promise<CategorySpendingDetail> {
    const category = categoryId === null ? null : await this.findCategory(categoryId);
    const sources = ofCategory(await this.spendingCollector.findSources(month), categoryId);
    const limit = category && (await this.findLimit(category.id, month));
    const spent = Money.sum(toSpendingItems(sources).map((item) => item.amount));
    return {
      month,
      category,
      limit,
      spent,
      status: limit && budgetStatusOf(spent, limit),
      ...sources,
    };
  }

  private async findCategory(id: string): Promise<Category> {
    const categories = await this.listCategories.execute();
    const category = categories.find((each) => each.id === id);
    if (!category) {
      throw new CategoryNotFoundError(id);
    }
    return category;
  }

  private async findLimit(categoryId: string, month: YearMonth): Promise<Money | null> {
    const limits = limitsInForceByCategory(await this.limits.findAll(), month);
    return limits.get(categoryId) ?? null;
  }
}

function ofCategory(
  { purchases, bills }: MonthSpendingSources,
  categoryId: string | null,
): MonthSpendingSources {
  return {
    purchases: purchases.filter((item) => item.transaction.categoryId === categoryId),
    bills: bills.filter((bill) => bill.expense.categoryId === categoryId),
  };
}
