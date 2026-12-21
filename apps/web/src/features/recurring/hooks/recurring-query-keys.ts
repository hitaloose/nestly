import type { PaymentCandidateFilter, YearMonth } from '@nestly/shared';

export const RECURRING_QUERY_KEY = ['recurring'] as const;
export const MONTHLY_ENTRIES_QUERY_KEY = ['monthly-entries'] as const;

export function monthlyEntriesQueryKey(month: YearMonth) {
  return [...MONTHLY_ENTRIES_QUERY_KEY, month.toString()] as const;
}

// Under the monthly entries key, so settling or linking any bill refreshes the candidates too.
export function paymentCandidatesQueryKey(entryId: string, filter: PaymentCandidateFilter) {
  return [...MONTHLY_ENTRIES_QUERY_KEY, 'payment-candidates', entryId, filter] as const;
}

// Under the monthly entries key, so linking or unlinking a purchase refreshes Compras too.
export function billPaymentsQueryKey(month: YearMonth) {
  return [...MONTHLY_ENTRIES_QUERY_KEY, 'bill-payments', month.toString()] as const;
}

// Under the recurring key, so a sync refreshes the cards and their charges too.
export const CARDS_QUERY_KEY = [...RECURRING_QUERY_KEY, 'cards'] as const;

export function cardChargesQueryKey(cardAccountId: string) {
  return [...RECURRING_QUERY_KEY, 'card-charges', cardAccountId] as const;
}
