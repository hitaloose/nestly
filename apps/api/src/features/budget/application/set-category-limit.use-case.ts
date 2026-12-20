import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { Money } from '../../../shared/domain/money';
import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { CategoryLimit } from '../domain/category-limit';
import { CATEGORY_LIMIT_WRITER, CategoryLimitWriter } from './ports/category-limit.writer';

export interface SetCategoryLimitInput {
  categoryId: string;
  /** null removes the limit. */
  amountCents: number | null;
}

/** The limit applies from the current month on; past months keep the limit they had. */
@Injectable()
export class SetCategoryLimitUseCase {
  constructor(
    private readonly getActiveCategory: GetActiveCategoryUseCase,
    @Inject(CATEGORY_LIMIT_WRITER) private readonly writer: CategoryLimitWriter,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: SetCategoryLimitInput): Promise<void> {
    await this.getActiveCategory.execute(input.categoryId);
    const limit = CategoryLimit.create({
      categoryId: input.categoryId,
      effectiveFrom: currentMonthOf(this.clock),
      amount: input.amountCents === null ? null : Money.fromCents(input.amountCents),
    });
    await this.writer.save(limit);
  }
}
