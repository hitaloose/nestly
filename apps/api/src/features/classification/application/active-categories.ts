import { Category } from '../../categories/domain/category';
import { CategoryOption } from './ports/transaction-classifier';

export interface ActiveCategories {
  ids: ReadonlySet<string>;
  options: CategoryOption[];
}

export function toActiveCategories(categories: readonly Category[]): ActiveCategories {
  const active = categories.filter((category) => !category.isArchived);
  return {
    ids: new Set(active.map((category) => category.id)),
    options: active.map((category) => ({ id: category.id, name: category.name.value })),
  };
}
