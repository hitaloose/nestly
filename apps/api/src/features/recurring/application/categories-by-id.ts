import { Category } from '../../categories/domain/category';
import { CategoryNotFoundError } from '../../categories/domain/category-errors';

export type CategoriesById = ReadonlyMap<string, Category>;

export function indexCategoriesById(categories: readonly Category[]): CategoriesById {
  return new Map(categories.map((category) => [category.id, category]));
}

// Categories are only archived, never deleted, so a missing one means broken data.
export function categoryFrom(categories: CategoriesById, id: string): Category {
  const category = categories.get(id);
  if (!category) {
    throw new CategoryNotFoundError(id);
  }
  return category;
}
