import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CategoryResponse } from '@nestly/shared';
import { CATEGORIES_QUERY_KEY } from './category-query-keys';

export function useCategoryMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<CategoryResponse>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
  });
}
