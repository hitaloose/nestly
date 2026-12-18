import { useQuery } from '@tanstack/react-query';
import { fetchCategories } from '../api/categories-api';
import { CATEGORIES_QUERY_KEY } from './category-query-keys';

export function useCategories() {
  return useQuery({ queryKey: CATEGORIES_QUERY_KEY, queryFn: fetchCategories });
}
