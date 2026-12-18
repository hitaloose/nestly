import type { YearMonth } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchMonthTransactions } from '../api/transactions-api';
import { monthTransactionsQueryKey } from './transaction-query-keys';

export function useMonthTransactions(month: YearMonth) {
  return useQuery({
    queryKey: monthTransactionsQueryKey(month),
    queryFn: () => fetchMonthTransactions(month),
  });
}
