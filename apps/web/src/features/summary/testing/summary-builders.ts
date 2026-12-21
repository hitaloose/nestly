import type {
  CategoryAllowanceResponse,
  DaySpendingResponse,
  TodaySummaryResponse,
} from '@nestly/shared';
import { aCategoryBudget, LEISURE, MARKET } from '../../budget/testing/budget-builders';
import { aTransaction } from '../../transactions/testing/transaction-builders';

export const RESTAURANTS = { id: 'restaurants', name: 'Restaurantes', color: '#A4541A' };
export const TRANSPORT = { id: 'transport', name: 'Transporte', color: '#5B4B98' };

export function aDaySpending(overrides: Partial<DaySpendingResponse> = {}): DaySpendingResponse {
  const transactions = overrides.transactions ?? [];
  return {
    date: '2026-12-19',
    totalCents: transactions.reduce((total, transaction) => total + transaction.amountCents, 0),
    transactions,
    ...overrides,
  };
}

/** 19 dez 2026: 13 days to spend what is left of the limit of Mercado. */
export function aCategoryAllowance(
  overrides: Partial<CategoryAllowanceResponse> = {},
): CategoryAllowanceResponse {
  return {
    ...aCategoryBudget(),
    availableCents: 9600,
    perWeekCents: 5169,
    perDayCents: 738,
    ...overrides,
  };
}

/** 19 dez 2026: two purchases today, one yesterday, the month over its plan in Lazer. */
export function aTodaySummary(overrides: Partial<TodaySummaryResponse> = {}): TodaySummaryResponse {
  return {
    today: aDaySpending({
      transactions: [
        aTransaction({
          id: 'ifood',
          displayName: 'iFood',
          occurredOn: '2026-12-19',
          category: RESTAURANTS,
          classificationStatus: 'auto',
        }),
        aTransaction({
          id: 'shell',
          displayName: 'Posto Shell',
          amountCents: 10000,
          occurredOn: '2026-12-19',
          institution: 'Mercado Pago',
          category: TRANSPORT,
          classificationStatus: 'auto',
        }),
      ],
    }),
    yesterday: aDaySpending({
      date: '2026-12-18',
      transactions: [
        aTransaction({
          id: 'uber',
          displayName: 'Uber',
          amountCents: 2350,
          occurredOn: '2026-12-18',
          category: TRANSPORT,
          classificationStatus: 'auto',
        }),
      ],
    }),
    month: {
      month: '2026-12',
      spentCents: 341290,
      plannedCents: 580000,
      freeCents: 580000 - 341290,
      daysLeft: 12,
    },
    limits: [
      aCategoryAllowance({
        category: LEISURE,
        limitCents: 40000,
        spentCents: 43200,
        status: 'over_limit',
        availableCents: -3200,
        perWeekCents: 0,
        perDayCents: 0,
      }),
      aCategoryAllowance({
        category: MARKET,
        limitCents: 120000,
        spentCents: 110400,
        status: 'near_limit',
      }),
      aCategoryAllowance({
        category: TRANSPORT,
        limitCents: 60000,
        spentCents: 21000,
        status: 'normal',
        availableCents: 39000,
        perWeekCents: 21000,
        perDayCents: 3000,
      }),
    ],
    ...overrides,
  };
}
