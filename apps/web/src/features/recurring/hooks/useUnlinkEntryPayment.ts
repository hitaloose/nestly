import { unlinkEntryPayment } from '../api/monthly-entries-api';
import { useRecurringMutation } from './useRecurringMutation';

export function useUnlinkEntryPayment() {
  return useRecurringMutation(unlinkEntryPayment);
}
