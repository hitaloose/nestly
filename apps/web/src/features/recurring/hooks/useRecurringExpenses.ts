import { useQuery } from '@tanstack/react-query';
import { fetchRecurringExpenses } from '../api/recurring-api';
import { RECURRING_QUERY_KEY } from './recurring-query-keys';

export function useRecurringExpenses() {
  return useQuery({ queryKey: RECURRING_QUERY_KEY, queryFn: fetchRecurringExpenses });
}
