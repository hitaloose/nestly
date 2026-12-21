import type {
  AdjustRecurringValueRequest,
  CreatedRecurringExpenseResponse,
  CreateRecurringExpenseRequest,
  RecurringExpenseResponse,
  UpdateRecurringExpenseRequest,
} from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const RECURRING_PATH = '/recurring';

export function fetchRecurringExpenses(): Promise<RecurringExpenseResponse[]> {
  return httpClient.get<RecurringExpenseResponse[]>(RECURRING_PATH);
}

export function createRecurringExpense(
  request: CreateRecurringExpenseRequest,
): Promise<CreatedRecurringExpenseResponse> {
  return httpClient.post<CreatedRecurringExpenseResponse>(RECURRING_PATH, request);
}

export function updateRecurringExpense(
  id: string,
  changes: UpdateRecurringExpenseRequest,
): Promise<void> {
  return httpClient.patch<void>(`${RECURRING_PATH}/${id}`, changes);
}

export function adjustRecurringValue(
  id: string,
  request: AdjustRecurringValueRequest,
): Promise<void> {
  return httpClient.post<void>(`${RECURRING_PATH}/${id}/value-versions`, request);
}

export function endRecurringExpense(id: string): Promise<void> {
  return httpClient.post<void>(`${RECURRING_PATH}/${id}/end`);
}

export function deleteRecurringExpense(id: string): Promise<void> {
  return httpClient.delete<void>(`${RECURRING_PATH}/${id}`);
}
