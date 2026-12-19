import type { UpdateRecurringExpenseRequest } from '@nestly/shared';
import { updateRecurringExpense } from '../api/recurring-api';
import { useRecurringMutation } from './useRecurringMutation';

interface UpdateRecurringExpenseVariables {
  id: string;
  changes: UpdateRecurringExpenseRequest;
}

export function useUpdateRecurringExpense() {
  return useRecurringMutation(({ id, changes }: UpdateRecurringExpenseVariables) =>
    updateRecurringExpense(id, changes),
  );
}
