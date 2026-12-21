import { YearMonth } from './year-month';

export const RECURRING_NAME_MAX_LENGTH = 40;
export const FIRST_DUE_DAY = 1;
export const LAST_DUE_DAY = 31;
/** Estimated recurring expenses average the actual amounts of up to this many settled months. */
export const ESTIMATED_AVERAGE_MONTHS = 6;
/** The payment candidates of a bill list at most this many purchases, closest amount first. */
export const PAYMENT_CANDIDATE_LIMIT = 30;
/** A purchase this far from the expected amount is still likely the same bill, as after a raise. */
export const AMOUNT_TOLERANCE_PERCENTAGE = 30;

const FULL_PERCENTAGE = 100;

export type RecurringKind = 'fixed' | 'estimated';

export type MonthlyEntryStatus = 'open' | 'settled';

export interface RecurringCategoryResponse {
  id: string;
  name: string;
  color: string;
}

export interface RecurringValueVersionResponse {
  /** YYYY-MM */
  effectiveFrom: string;
  /** YYYY-MM of the last month this value applies to; null for the latest version. */
  effectiveUntil: string | null;
  amountCents: number;
}

export interface RecurringSettlementResponse {
  /** YYYY-MM */
  month: string;
  actualCents: number;
}

export interface RecurringCardResponse {
  accountId: string;
  institution: string;
  name: string;
  /** How the bank names whoever charges it; null until a first charge is linked. */
  merchantName: string | null;
}

export interface RecurringExpenseResponse {
  id: string;
  name: string;
  kind: RecurringKind;
  category: RecurringCategoryResponse;
  dueDay: number;
  /** YYYY-MM */
  startMonth: string;
  /** YYYY-MM of the last month with an entry; null when it has no end. */
  endMonth: string | null;
  /** Fixed: the value in force this month. Estimated: the average expected this month. */
  currentAmountCents: number;
  /** The credit card it is charged to; null when it is paid some other way. */
  card: RecurringCardResponse | null;
  /** Oldest first. An estimated expense has a single version: its initial average. */
  valueVersions: RecurringValueVersionResponse[];
  /** The latest settled months (up to 3), oldest first. */
  recentSettlements: RecurringSettlementResponse[];
}

export interface CardChargeRequest {
  /** Left out in an update keeps the card; null takes the expense off it. */
  cardAccountId?: string | null;
  /** An earlier charge made on the card, which teaches the merchant to look for. */
  chargeTransactionId?: string | null;
}

export interface CreateRecurringExpenseRequest extends CardChargeRequest {
  name: string;
  kind: RecurringKind;
  categoryId: string;
  dueDay: number;
  startMonth: string;
  endMonth?: string | null;
  amountCents: number;
}

export interface UpdateRecurringExpenseRequest extends CardChargeRequest {
  name?: string;
  categoryId?: string;
  dueDay?: number;
}

export interface AdjustRecurringValueRequest {
  amountCents: number;
  effectiveFrom: string;
}

/** A purchase that paid, or could pay, a monthly entry. */
export interface PaymentCandidateResponse {
  transactionId: string;
  displayName: string;
  amountCents: number;
  /** YYYY-MM-DD */
  occurredOn: string;
  institution: string;
}

/** Which purchases to look for among those that may have paid a bill; both ends are included. */
export interface PaymentCandidateFilter {
  /** YYYY-MM-DD */
  from: string;
  /** YYYY-MM-DD */
  to: string;
  /** null for no lower limit. */
  minCents: number | null;
  /** null for no upper limit. */
  maxCents: number | null;
}

/** Where a payment most likely is: a month around the bill, near its expected amount. */
export function defaultPaymentCandidateFilter(
  billMonth: YearMonth,
  expectedCents: number,
): PaymentCandidateFilter {
  return {
    from: `${billMonth.previous().toString()}-01`,
    to: lastDayOf(billMonth.next()),
    minCents: percentageOf(expectedCents, FULL_PERCENTAGE - AMOUNT_TOLERANCE_PERCENTAGE),
    maxCents: percentageOf(expectedCents, FULL_PERCENTAGE + AMOUNT_TOLERANCE_PERCENTAGE),
  };
}

// Day 0 of the following month is the last day of this one.
function lastDayOf(month: YearMonth): string {
  const day = new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
  return `${month.toString()}-${day}`;
}

function percentageOf(cents: number, percentage: number): number {
  return Math.round((cents * percentage) / FULL_PERCENTAGE);
}

export interface MonthlyEntryResponse {
  /** null for a projected entry of a future month, which is not stored yet. */
  id: string | null;
  recurringExpenseId: string;
  name: string;
  kind: RecurringKind;
  category: RecurringCategoryResponse;
  /** YYYY-MM-DD */
  dueDate: string;
  expectedCents: number;
  actualCents: number | null;
  status: MonthlyEntryStatus;
  projected: boolean;
  /** The credit card it is charged to; null when it is paid some other way. */
  card: RecurringCardResponse | null;
  /** Open, but only until the card is charged: nothing to settle by hand yet. */
  awaitingCharge: boolean;
  /** The purchase that paid this entry; the budget counts the entry instead of it. */
  payment: PaymentCandidateResponse | null;
}

export interface MonthlyEntryListResponse {
  month: string;
  /** Actual amount of settled entries plus the expected amount of open ones. */
  totalCents: number;
  /** Bills to settle by hand; leaves out those still waiting for the card. */
  openCount: number;
  entries: MonthlyEntryResponse[];
}

export interface SettleMonthlyEntryRequest {
  /** Required for estimated entries; must be left out for fixed ones. */
  actualCents?: number;
}

export interface CreatedRecurringExpenseResponse {
  id: string;
}

export interface LinkEntryPaymentRequest {
  transactionId: string;
}

export interface BillPaymentResponse {
  transactionId: string;
  monthlyEntryId: string;
  /** Name of the recurring expense the purchase paid. */
  name: string;
}

export type BillPaymentListResponse = BillPaymentResponse[];
