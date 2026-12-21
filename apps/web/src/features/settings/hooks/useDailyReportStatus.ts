import { useQuery } from '@tanstack/react-query';
import { fetchDailyReportStatus } from '../api/daily-report-api';
import { DAILY_REPORT_STATUS_QUERY_KEY } from './daily-report-query-keys';

export function useDailyReportStatus() {
  return useQuery({ queryKey: DAILY_REPORT_STATUS_QUERY_KEY, queryFn: fetchDailyReportStatus });
}
