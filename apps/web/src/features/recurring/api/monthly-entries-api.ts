import type {
  MonthlyEntryListResponse,
  SettleMonthlyEntryRequest,
  YearMonth,
} from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const MONTHLY_ENTRIES_PATH = '/monthly-entries';

export function fetchMonthlyEntries(month: YearMonth): Promise<MonthlyEntryListResponse> {
  return httpClient.get<MonthlyEntryListResponse>(
    `${MONTHLY_ENTRIES_PATH}?month=${month.toString()}`,
  );
}

export function settleMonthlyEntry(id: string, request: SettleMonthlyEntryRequest): Promise<void> {
  return httpClient.post<void>(`${MONTHLY_ENTRIES_PATH}/${id}/settle`, request);
}

export function reopenMonthlyEntry(id: string): Promise<void> {
  return httpClient.post<void>(`${MONTHLY_ENTRIES_PATH}/${id}/reopen`);
}
