import type { CategoryBudgetResponse } from './budget';
import type { TransactionResponse } from './transactions';

export interface DaySpendingResponse {
  /** Local date in America/Sao_Paulo, formatted as YYYY-MM-DD. */
  date: string;
  /** Every purchase of the day, as in Compras: refunds subtract, bill payments count. */
  totalCents: number;
  /** Newest first. */
  transactions: TransactionResponse[];
}

export interface MonthOutlookResponse {
  /** YYYY-MM */
  month: string;
  /** Same figures as the month budget. */
  spentCents: number;
  plannedCents: number;
  freeCents: number;
  /** Days after today until the end of the month. */
  daysLeft: number;
}

/** A category with a limit and how much can still be spent on it until the end of the month. */
export interface CategoryAllowanceResponse extends CategoryBudgetResponse {
  /** Negative once the category went over its limit. */
  availableCents: number;
  /** For seven days, or for the days left when they are fewer. */
  perWeekCents: number;
  /** The days left count today. */
  perDayCents: number;
}

export interface TodaySummaryResponse {
  today: DaySpendingResponse;
  /** Pluggy syncs once a day, so yesterday is usually the freshest complete day. */
  yesterday: DaySpendingResponse;
  month: MonthOutlookResponse;
  /** Every category with a limit: over it first, then by share of the limit used. */
  limits: CategoryAllowanceResponse[];
}
