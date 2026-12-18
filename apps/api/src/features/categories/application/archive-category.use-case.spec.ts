import { FakeClock } from '../../../shared/testing/fake-clock';
import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryNotFoundError } from '../domain/category-errors';
import { CategoryName } from '../domain/category-name';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { ArchiveCategoryUseCase } from './archive-category.use-case';

const MARKET_ID = 'market';
const NOW = new Date('2026-12-18T13:00:00Z');

describe('ArchiveCategoryUseCase', () => {
  let repository: InMemoryCategoryRepository;
  let archiveCategory: ArchiveCategoryUseCase;

  beforeEach(async () => {
    repository = new InMemoryCategoryRepository();
    archiveCategory = new ArchiveCategoryUseCase(repository, repository, new FakeClock(NOW));
    await repository.save(
      Category.create({
        id: MARKET_ID,
        name: CategoryName.create('Mercado'),
        color: CategoryColor.create('#2A5F96'),
      }),
    );
  });

  it('archives the category now', async () => {
    await archiveCategory.execute(MARKET_ID);

    expect((await repository.findById(MARKET_ID))?.archivedAt).toEqual(NOW);
  });

  it('fails for an unknown category', async () => {
    await expect(archiveCategory.execute('unknown')).rejects.toThrow(CategoryNotFoundError);
  });
});
