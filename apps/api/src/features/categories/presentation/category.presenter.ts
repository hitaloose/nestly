import { CategoryResponse } from '@nestly/shared';
import { Category } from '../domain/category';

export function toCategoryResponse(category: Category): CategoryResponse {
  return {
    id: category.id,
    name: category.name.value,
    color: category.color.value,
    archived: category.isArchived,
  };
}
