import { archiveCategory } from '../api/categories-api';
import { useCategoryMutation } from './useCategoryMutation';

export function useArchiveCategory() {
  return useCategoryMutation(archiveCategory);
}
