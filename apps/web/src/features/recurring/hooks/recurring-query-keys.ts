import type { YearMonth } from '@nestly/shared';

export const RECURRING_QUERY_KEY = ['recurring'] as const;
export const MONTHLY_ENTRIES_QUERY_KEY = ['monthly-entries'] as const;

export function monthlyEntriesQueryKey(month: YearMonth) {
  return [...MONTHLY_ENTRIES_QUERY_KEY, month.toString()] as const;
}
