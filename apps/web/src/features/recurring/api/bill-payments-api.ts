import type { BillPaymentListResponse, YearMonth } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function fetchBillPayments(month: YearMonth): Promise<BillPaymentListResponse> {
  return httpClient.get<BillPaymentListResponse>(`/bill-payments?month=${month.toString()}`);
}
