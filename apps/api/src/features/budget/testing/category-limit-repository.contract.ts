import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CategoryLimitReader } from '../application/ports/category-limit.reader';
import { CategoryLimitWriter } from '../application/ports/category-limit.writer';
import { CategoryLimit } from '../domain/category-limit';

export type CategoryLimitRepository = CategoryLimitReader & CategoryLimitWriter;

/** Categories the repository under test must already know, since limits point at them. */
export const MARKET_CATEGORY_ID = 'e3ac9f2b-6eb0-4b78-9d34-0fa1b2c3d4e5';
export const LEISURE_CATEGORY_ID = 'f4bd0a3c-7fc1-4c89-8e45-1ab2c3d4e5f6';

function aLimit(categoryId: string, effectiveFrom: string, cents: number | null): CategoryLimit {
  return CategoryLimit.create({
    categoryId,
    effectiveFrom: YearMonth.parse(effectiveFrom),
    amount: cents === null ? null : Money.fromCents(cents),
  });
}

function describeLimits(limits: readonly CategoryLimit[]): string[] {
  return limits
    .map(
      (limit) =>
        `${limit.categoryId}:${limit.effectiveFrom.toString()}:${limit.amount?.cents ?? 'none'}`,
    )
    .sort();
}

export function describeCategoryLimitRepositoryContract(
  createRepository: () => Promise<CategoryLimitRepository>,
): void {
  let repository: CategoryLimitRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('starts without limits', async () => {
    expect(await repository.findAll()).toEqual([]);
  });

  it('keeps every version of every category, removals included', async () => {
    await repository.save(aLimit(MARKET_CATEGORY_ID, '2026-11', 100000));
    await repository.save(aLimit(MARKET_CATEGORY_ID, '2026-12', 120000));
    await repository.save(aLimit(LEISURE_CATEGORY_ID, '2026-12', null));

    expect(describeLimits(await repository.findAll())).toEqual(
      [
        `${MARKET_CATEGORY_ID}:2026-11:100000`,
        `${MARKET_CATEGORY_ID}:2026-12:120000`,
        `${LEISURE_CATEGORY_ID}:2026-12:none`,
      ].sort(),
    );
  });

  it('replaces the version of the same category and month', async () => {
    await repository.save(aLimit(MARKET_CATEGORY_ID, '2026-12', 120000));
    await repository.save(aLimit(MARKET_CATEGORY_ID, '2026-12', 150000));

    expect(describeLimits(await repository.findAll())).toEqual([
      `${MARKET_CATEGORY_ID}:2026-12:150000`,
    ]);
  });
}
