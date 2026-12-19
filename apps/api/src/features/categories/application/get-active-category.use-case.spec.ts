import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { InactiveCategoryError } from '../domain/category-errors';
import { CategoryName } from '../domain/category-name';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { GetActiveCategoryUseCase } from './get-active-category.use-case';

const HOME_ID = '0b7e3a52-1f43-4d5e-9a0c-6f1b2c3d4e51';
const PETS_ID = '1c8f4b63-2a54-4e6f-8b1d-7a2c3d4e5f62';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

function buildCategory(id: string, name: string): Category {
  return Category.create({
    id,
    name: CategoryName.create(name),
    color: CategoryColor.create('#0F5E54'),
  });
}

describe('GetActiveCategoryUseCase', () => {
  let getActiveCategory: GetActiveCategoryUseCase;

  beforeEach(async () => {
    const repository = new InMemoryCategoryRepository();
    const pets = buildCategory(PETS_ID, 'Pets');
    pets.archive(new Date('2026-12-18T10:00:00Z'));
    await repository.saveMany([buildCategory(HOME_ID, 'Moradia'), pets]);
    getActiveCategory = new GetActiveCategoryUseCase(repository);
  });

  it('returns an active category', async () => {
    const category = await getActiveCategory.execute(HOME_ID);

    expect(category.name.value).toBe('Moradia');
  });

  it('rejects an archived category', async () => {
    await expect(getActiveCategory.execute(PETS_ID)).rejects.toThrow(InactiveCategoryError);
  });

  it('rejects an unknown category', async () => {
    await expect(getActiveCategory.execute(UNKNOWN_ID)).rejects.toThrow(InactiveCategoryError);
  });
});
