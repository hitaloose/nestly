import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryNotFoundError } from '../domain/category-errors';
import { CategoryName } from '../domain/category-name';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { UnarchiveCategoryUseCase } from './unarchive-category.use-case';

const MARKET_ID = 'market';

describe('UnarchiveCategoryUseCase', () => {
  let repository: InMemoryCategoryRepository;
  let unarchiveCategory: UnarchiveCategoryUseCase;

  beforeEach(async () => {
    repository = new InMemoryCategoryRepository();
    unarchiveCategory = new UnarchiveCategoryUseCase(repository, repository);
    const market = Category.restore({
      id: MARKET_ID,
      name: CategoryName.create('Mercado'),
      color: CategoryColor.create('#2A5F96'),
      archivedAt: new Date('2026-12-18T13:00:00Z'),
    });
    await repository.save(market);
  });

  it('makes the category active again', async () => {
    await unarchiveCategory.execute(MARKET_ID);

    expect((await repository.findById(MARKET_ID))?.isArchived).toBe(false);
  });

  it('fails for an unknown category', async () => {
    await expect(unarchiveCategory.execute('unknown')).rejects.toThrow(CategoryNotFoundError);
  });
});
