import type {
  CategorizeTransactionRequest,
  TransactionListResponse,
  YearMonth,
} from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function fetchMonthTransactions(month: YearMonth): Promise<TransactionListResponse> {
  return httpClient.get<TransactionListResponse>(`/transactions?month=${month.toString()}`);
}

export function ignoreTransaction(transactionId: string): Promise<void> {
  return httpClient.post<void>(`/transactions/${transactionId}/ignore`);
}

export function countTransactionAgain(transactionId: string): Promise<void> {
  return httpClient.post<void>(`/transactions/${transactionId}/unignore`);
}

export function categorizeTransaction(
  transactionId: string,
  request: CategorizeTransactionRequest,
): Promise<void> {
  return httpClient.post<void>(`/transactions/${transactionId}/category`, request);
}
