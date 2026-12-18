import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryNameAlreadyExistsError, CategoryNotFoundError } from '../domain/category-errors';
import { CategoryName } from '../domain/category-name';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { UpdateCategoryUseCase } from './update-category.use-case';

const MARKET_ID = 'market';
const LEISURE_ID = 'leisure';

function buildCategory(id: string, name: string): Category {
  return Category.create({
    id,
    name: CategoryName.create(name),
    color: CategoryColor.create('#2A5F96'),
  });
}

describe('UpdateCategoryUseCase', () => {
  let repository: InMemoryCategoryRepository;
  let updateCategory: UpdateCategoryUseCase;

  beforeEach(async () => {
    repository = new InMemoryCategoryRepository();
    updateCategory = new UpdateCategoryUseCase(repository, repository);
    await repository.saveMany([
      buildCategory(MARKET_ID, 'Mercado'),
      buildCategory(LEISURE_ID, 'Lazer'),
    ]);
  });

  it('renames the category', async () => {
    await updateCategory.execute({ id: MARKET_ID, name: 'Supermercado' });

    expect((await repository.findById(MARKET_ID))?.name.value).toBe('Supermercado');
  });

  it('changes only the color when no name is given', async () => {
    await updateCategory.execute({ id: MARKET_ID, color: '#B23A48' });

    const stored = await repository.findById(MARKET_ID);
    expect(stored?.name.value).toBe('Mercado');
    expect(stored?.color.value).toBe('#B23A48');
  });

  it('lets a category keep its own name with different case', async () => {
    const updated = await updateCategory.execute({ id: MARKET_ID, name: 'MERCADO' });

    expect(updated.name.value).toBe('MERCADO');
  });

  it('rejects the name of another category', async () => {
    await expect(updateCategory.execute({ id: MARKET_ID, name: 'lazer' })).rejects.toThrow(
      CategoryNameAlreadyExistsError,
    );
  });

  it('fails for an unknown category', async () => {
    await expect(updateCategory.execute({ id: 'unknown', name: 'Pets' })).rejects.toThrow(
      CategoryNotFoundError,
    );
  });
});
