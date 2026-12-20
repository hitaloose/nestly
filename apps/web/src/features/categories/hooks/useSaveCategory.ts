import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setCategoryLimit } from '../../budget/api/budget-api';
import { BUDGET_QUERY_KEY } from '../../budget/hooks/budget-query-keys';
import { FORECAST_QUERY_KEY } from '../../forecast/hooks/forecast-query-keys';
import { SUMMARY_QUERY_KEY } from '../../summary/hooks/summary-query-keys';
import { updateCategory, type CategoryInput } from '../api/categories-api';
import { CATEGORIES_QUERY_KEY } from './category-query-keys';

export interface SaveCategoryVariables {
  id: string;
  changes: Partial<CategoryInput>;
  /** Left out when the limit did not change; null removes it. */
  limitCents?: number | null;
}

async function saveCategory({ id, changes, limitCents }: SaveCategoryVariables): Promise<void> {
  await updateCategory(id, changes);
  if (limitCents !== undefined) {
    await setCategoryLimit(id, { amountCents: limitCents });
  }
}

export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveCategory,
    // The name may be saved even if the limit then fails, so refresh both either way.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SUMMARY_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: FORECAST_QUERY_KEY }),
      ]),
  });
}
