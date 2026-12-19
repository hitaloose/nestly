import { RecurringCategoryResponse } from '@nestly/shared';
import { Category } from '../../categories/domain/category';

export function toRecurringCategoryResponse(category: Category): RecurringCategoryResponse {
  return { id: category.id, name: category.name.value, color: category.color.value };
}
