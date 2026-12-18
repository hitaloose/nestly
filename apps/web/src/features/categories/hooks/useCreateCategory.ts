import { createCategory } from '../api/categories-api';
import { useCategoryMutation } from './useCategoryMutation';

export function useCreateCategory() {
  return useCategoryMutation(createCategory);
}
