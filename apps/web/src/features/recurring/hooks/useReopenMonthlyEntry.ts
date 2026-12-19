import { reopenMonthlyEntry } from '../api/monthly-entries-api';
import { useRecurringMutation } from './useRecurringMutation';

export function useReopenMonthlyEntry() {
  return useRecurringMutation(reopenMonthlyEntry);
}
