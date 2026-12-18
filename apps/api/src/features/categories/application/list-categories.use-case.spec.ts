import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryName } from '../domain/category-name';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { ListCategoriesUseCase } from './list-categories.use-case';

function buildCategory(name: string): Category {
  return Category.create({
    id: name,
    name: CategoryName.create(name),
    color: CategoryColor.create('#2A5F96'),
  });
}

describe('ListCategoriesUseCase', () => {
  it('lists active and archived categories in alphabetical order', async () => {
    const repository = new InMemoryCategoryRepository();
    const leisure = buildCategory('Lazer');
    leisure.archive(new Date('2026-12-18T13:00:00Z'));
    await repository.saveMany([buildCategory('Saúde'), leisure, buildCategory('Educação')]);

    const categories = await new ListCategoriesUseCase(repository).execute();

    expect(categories.map((category) => category.name.value)).toEqual([
      'Educação',
      'Lazer',
      'Saúde',
    ]);
  });
});
