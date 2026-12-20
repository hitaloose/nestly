import { useQuery } from '@tanstack/react-query';
import { fetchTodaySummary } from '../api/summary-api';
import { TODAY_SUMMARY_QUERY_KEY } from './summary-query-keys';

export function useTodaySummary() {
  return useQuery({ queryKey: TODAY_SUMMARY_QUERY_KEY, queryFn: fetchTodaySummary });
}
