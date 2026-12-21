import type {
  MonthlyEntryResponse,
  RecurringCardResponse,
  RecurringCategoryResponse,
  RecurringExpenseResponse,
} from '@nestly/shared';

export const HOME: RecurringCategoryResponse = { id: 'home', name: 'Moradia', color: '#0F5E54' };

export const NUBANK_CARD: RecurringCardResponse = {
  accountId: 'nubank-card',
  institution: 'Nubank',
  name: 'Ultravioleta',
  merchantName: 'NETFLIX.COM',
};

export function aRecurringExpense(
  overrides: Partial<RecurringExpenseResponse> = {},
): RecurringExpenseResponse {
  return {
    id: 'rent',
    name: 'Aluguel',
    kind: 'fixed',
    category: HOME,
    dueDay: 5,
    startMonth: '2026-03',
    endMonth: null,
    currentAmountCents: 180000,
    card: null,
    valueVersions: [{ effectiveFrom: '2026-03', effectiveUntil: null, amountCents: 180000 }],
    recentSettlements: [],
    ...overrides,
  };
}

export function anEstimatedExpense(
  overrides: Partial<RecurringExpenseResponse> = {},
): RecurringExpenseResponse {
  return aRecurringExpense({
    id: 'energy',
    name: 'Energia',
    kind: 'estimated',
    dueDay: 20,
    startMonth: '2026-01',
    currentAmountCents: 23000,
    card: null,
    valueVersions: [{ effectiveFrom: '2026-01', effectiveUntil: null, amountCents: 23000 }],
    ...overrides,
  });
}

export function aMonthlyEntry(overrides: Partial<MonthlyEntryResponse> = {}): MonthlyEntryResponse {
  return {
    id: 'rent-2026-12',
    recurringExpenseId: 'rent',
    name: 'Aluguel',
    kind: 'fixed',
    category: HOME,
    dueDate: '2026-12-05',
    expectedCents: 180000,
    actualCents: null,
    status: 'open',
    projected: false,
    card: null,
    awaitingCharge: false,
    payment: null,
    ...overrides,
  };
}
