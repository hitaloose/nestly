import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { Money } from '../../../shared/domain/money';
import { limitsInForceByCategory } from '../domain/category-limit';
import { CATEGORY_LIMIT_READER, CategoryLimitReader } from './ports/category-limit.reader';

export interface CurrentLimit {
  categoryId: string;
  amount: Money;
}

/** The limits in force this month; categories without one are left out. */
@Injectable()
export class ListCurrentLimitsUseCase {
  constructor(
    @Inject(CATEGORY_LIMIT_READER) private readonly reader: CategoryLimitReader,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(): Promise<CurrentLimit[]> {
    const limits = limitsInForceByCategory(await this.reader.findAll(), currentMonthOf(this.clock));
    return [...limits].map(([categoryId, amount]) => ({ categoryId, amount }));
  }
}
