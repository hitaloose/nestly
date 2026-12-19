import { settleMonthlyEntry } from '../api/monthly-entries-api';
import { useRecurringMutation } from './useRecurringMutation';

interface SettleMonthlyEntryVariables {
  id: string;
  /** Left out to pay a fixed entry with its expected amount. */
  actualCents?: number;
}

export function useSettleMonthlyEntry() {
  return useRecurringMutation(({ id, actualCents }: SettleMonthlyEntryVariables) =>
    settleMonthlyEntry(id, actualCents === undefined ? {} : { actualCents }),
  );
}
