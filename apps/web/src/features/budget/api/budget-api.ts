import type {
  CategorySpendingResponse,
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

export function fetchCategorySpending(
  categoryId: string,
  month: YearMonth,
): Promise<CategorySpendingResponse> {
  return httpClient.get<CategorySpendingResponse>(
    `${BUDGET_PATH}/categories/${categoryId}?month=${month.toString()}`,
  );
}

export function fetchUncategorizedSpending(month: YearMonth): Promise<CategorySpendingResponse> {
  return httpClient.get<CategorySpendingResponse>(
    `${BUDGET_PATH}/uncategorized?month=${month.toString()}`,
  );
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
