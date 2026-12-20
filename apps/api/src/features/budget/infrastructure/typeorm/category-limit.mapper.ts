import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import { CategoryLimit } from '../../domain/category-limit';
import { CategoryLimitOrmEntity } from './category-limit.orm-entity';

export function toCategoryLimit(entity: CategoryLimitOrmEntity): CategoryLimit {
  return CategoryLimit.restore({
    categoryId: entity.categoryId,
    effectiveFrom: YearMonth.parse(entity.effectiveFrom),
    amount: entity.amountCents === null ? null : Money.fromCents(entity.amountCents),
  });
}

export function toCategoryLimitOrmEntity(limit: CategoryLimit): CategoryLimitOrmEntity {
  const entity = new CategoryLimitOrmEntity();
  entity.categoryId = limit.categoryId;
  entity.effectiveFrom = limit.effectiveFrom.toString();
  entity.amountCents = limit.amount?.cents ?? null;
  return entity;
}
