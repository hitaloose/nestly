import { endRecurringExpense } from '../api/recurring-api';
import { useRecurringMutation } from './useRecurringMutation';

export function useEndRecurringExpense() {
  return useRecurringMutation(endRecurringExpense);
}
