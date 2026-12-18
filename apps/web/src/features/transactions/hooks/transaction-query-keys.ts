import type { YearMonth } from '@nestly/shared';

export const TRANSACTIONS_QUERY_KEY = ['transactions'] as const;

export function monthTransactionsQueryKey(month: YearMonth) {
  return [...TRANSACTIONS_QUERY_KEY, month.toString()] as const;
}
