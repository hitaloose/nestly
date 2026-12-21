import { deleteRecurringExpense } from '../api/recurring-api';
import { useRecurringMutation } from './useRecurringMutation';

export function useDeleteRecurringExpense() {
  return useRecurringMutation(deleteRecurringExpense);
}
