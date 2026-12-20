import type {
  LinkEntryPaymentRequest,
  MonthlyEntryListResponse,
  PaymentCandidateResponse,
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

export function fetchPaymentCandidates(id: string): Promise<PaymentCandidateResponse[]> {
  return httpClient.get<PaymentCandidateResponse[]>(
    `${MONTHLY_ENTRIES_PATH}/${id}/payment-candidates`,
  );
}

export function linkEntryPayment(id: string, request: LinkEntryPaymentRequest): Promise<void> {
  return httpClient.put<void>(`${MONTHLY_ENTRIES_PATH}/${id}/payment`, request);
}

export function unlinkEntryPayment(id: string): Promise<void> {
  return httpClient.delete(`${MONTHLY_ENTRIES_PATH}/${id}/payment`);
}
