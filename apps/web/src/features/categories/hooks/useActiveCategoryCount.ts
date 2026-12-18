import { useCategories } from './useCategories';

export function useActiveCategoryCount(): number | undefined {
  const { data } = useCategories();
  return data?.filter((category) => !category.archived).length;
}
