import { createRecurringExpense } from '../api/recurring-api';
import { useRecurringMutation } from './useRecurringMutation';

export function useCreateRecurringExpense() {
  return useRecurringMutation(createRecurringExpense);
}
