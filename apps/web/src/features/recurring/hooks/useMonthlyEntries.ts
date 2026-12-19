import type { YearMonth } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchMonthlyEntries } from '../api/monthly-entries-api';
import { monthlyEntriesQueryKey } from './recurring-query-keys';

export function useMonthlyEntries(month: YearMonth) {
  return useQuery({
    queryKey: monthlyEntriesQueryKey(month),
    queryFn: () => fetchMonthlyEntries(month),
  });
}
