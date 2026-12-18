import type { TransactionListResponse, YearMonth } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function fetchMonthTransactions(month: YearMonth): Promise<TransactionListResponse> {
  return httpClient.get<TransactionListResponse>(`/transactions?month=${month.toString()}`);
}
