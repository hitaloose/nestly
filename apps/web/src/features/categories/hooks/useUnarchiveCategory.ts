import { unarchiveCategory } from '../api/categories-api';
import { useCategoryMutation } from './useCategoryMutation';

export function useUnarchiveCategory() {
  return useCategoryMutation(unarchiveCategory);
}
