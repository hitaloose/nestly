import { updateCategory, type CategoryInput } from '../api/categories-api';
import { useCategoryMutation } from './useCategoryMutation';

interface UpdateCategoryVariables {
  id: string;
  changes: Partial<CategoryInput>;
}

export function useUpdateCategory() {
  return useCategoryMutation(({ id, changes }: UpdateCategoryVariables) =>
    updateCategory(id, changes),
  );
}
