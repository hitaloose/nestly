import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryName } from '../domain/category-name';
import { DEFAULT_CATEGORIES } from '../domain/default-categories';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { SeedDefaultCategoriesUseCase } from './seed-default-categories.use-case';

describe('SeedDefaultCategoriesUseCase', () => {
  let repository: InMemoryCategoryRepository;
  let seedDefaultCategories: SeedDefaultCategoriesUseCase;

  beforeEach(() => {
    repository = new InMemoryCategoryRepository();
    seedDefaultCategories = new SeedDefaultCategoriesUseCase(repository, repository);
  });

  it('creates the default categories with their colors when there are none', async () => {
    await seedDefaultCategories.execute();

    const stored = await repository.findAll();
    expect(
      stored.map((category) => ({ name: category.name.value, color: category.color.value })),
    ).toEqual(DEFAULT_CATEGORIES);
  });

  it('does not duplicate the defaults when run again', async () => {
    await seedDefaultCategories.execute();
    await seedDefaultCategories.execute();

    expect(await repository.findAll()).toHaveLength(DEFAULT_CATEGORIES.length);
  });

  it('does nothing when any category already exists', async () => {
    await repository.save(
      Category.create({
        id: 'pets',
        name: CategoryName.create('Pets'),
        color: CategoryColor.create('#7A5F17'),
      }),
    );

    await seedDefaultCategories.execute();

    expect(await repository.findAll()).toHaveLength(1);
  });
});
