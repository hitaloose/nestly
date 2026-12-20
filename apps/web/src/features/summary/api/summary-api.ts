import type { TodaySummaryResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function fetchTodaySummary(): Promise<TodaySummaryResponse> {
  return httpClient.get<TodaySummaryResponse>('/summary/today');
}
