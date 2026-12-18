import { CategoryNameAlreadyExistsError } from '../domain/category-errors';
import { CategoryName } from '../domain/category-name';
import { CategoryReader } from './ports/category.reader';

export async function ensureCategoryNameIsAvailable(
  reader: CategoryReader,
  name: CategoryName,
  ownerId?: string,
): Promise<void> {
  const existing = await reader.findByNormalizedName(name.normalized);
  if (existing && existing.id !== ownerId) {
    throw new CategoryNameAlreadyExistsError(name.value);
  }
}
