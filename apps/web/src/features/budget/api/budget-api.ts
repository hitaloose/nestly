import type {
  CategoryLimitsResponse,
  MonthBudgetResponse,
  SetCategoryLimitRequest,
  YearMonth,
} from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const BUDGET_PATH = '/budget';
const LIMITS_PATH = `${BUDGET_PATH}/limits`;

export function fetchMonthBudget(month: YearMonth): Promise<MonthBudgetResponse> {
  return httpClient.get<MonthBudgetResponse>(`${BUDGET_PATH}?month=${month.toString()}`);
}

export function fetchCurrentLimits(): Promise<CategoryLimitsResponse> {
  return httpClient.get<CategoryLimitsResponse>(LIMITS_PATH);
}

export function setCategoryLimit(
  categoryId: string,
  request: SetCategoryLimitRequest,
): Promise<void> {
  return httpClient.put<void>(`${LIMITS_PATH}/${categoryId}`, request);
}
