import type { CategoryBudgetResponse, MonthBudgetResponse } from '@nestly/shared';

export const MARKET = { id: 'market', name: 'Mercado', color: '#2A5F96' };
export const LEISURE = { id: 'leisure', name: 'Lazer', color: '#B8417A' };
export const HOME = { id: 'home', name: 'Moradia', color: '#0F5E54' };

export function aCategoryBudget(
  overrides: Partial<CategoryBudgetResponse> = {},
): CategoryBudgetResponse {
  return {
    category: MARKET,
    limitCents: 120000,
    spentCents: 110400,
    status: 'near_limit',
    ...overrides,
  };
}

export function aMonthBudget(overrides: Partial<MonthBudgetResponse> = {}): MonthBudgetResponse {
  return {
    month: '2026-12',
    plannedCents: 160000,
    spentCents: 341200,
    freeCents: 160000 - 341200,
    limited: [
      aCategoryBudget(),
      aCategoryBudget({
        category: LEISURE,
        limitCents: 40000,
        spentCents: 43200,
        status: 'over_limit',
      }),
    ],
    unlimited: [
      aCategoryBudget({ category: HOME, limitCents: null, spentCents: 180000, status: null }),
    ],
    uncategorizedCents: 7600,
    ...overrides,
  };
}
