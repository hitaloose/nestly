import { Category } from '../domain/category';
import { CategoryNotFoundError } from '../domain/category-errors';
import { CategoryReader } from './ports/category.reader';

export async function findCategoryOrFail(reader: CategoryReader, id: string): Promise<Category> {
  const category = await reader.findById(id);
  if (!category) {
    throw new CategoryNotFoundError(id);
  }
  return category;
}
