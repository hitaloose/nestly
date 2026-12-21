import type { MonthlyEntryResponse } from './recurring';
import type { TransactionResponse } from './transactions';

/** From this share of the limit on, a category is near its limit. */
export const NEAR_LIMIT_PERCENTAGE = 80;

export type BudgetStatus = 'normal' | 'near_limit' | 'over_limit';

export interface BudgetCategoryResponse {
  id: string;
  name: string;
  color: string;
}

export interface CategoryBudgetResponse {
  category: BudgetCategoryResponse;
  /** null when the category has no limit in force that month. */
  limitCents: number | null;
  /** Purchases plus recurring entries of the month; purchases that paid a bill are left out. */
  spentCents: number;
  /** null when the category has no limit. */
  status: BudgetStatus | null;
}

export interface MonthBudgetResponse {
  /** YYYY-MM */
  month: string;
  /** Sum of the limits in force. */
  plannedCents: number;
  /** Everything spent in the month, with or without limit or category. */
  spentCents: number;
  /** plannedCents − spentCents; negative when the month went over. */
  freeCents: number;
  /** Categories with a limit, highest spending first. */
  limited: CategoryBudgetResponse[];
  /** Categories without a limit that had spending, highest spending first. */
  unlimited: CategoryBudgetResponse[];
  /** Purchases still without a category. */
  uncategorizedCents: number;
}

/** What makes up the total of a category in a month: purchases plus bills add up to it. */
export interface CategorySpendingResponse {
  /** YYYY-MM */
  month: string;
  /** null for the purchases still without a category. */
  category: BudgetCategoryResponse | null;
  limitCents: number | null;
  spentCents: number;
  status: BudgetStatus | null;
  /** Newest first, without ignored purchases or those that paid a bill. */
  purchases: TransactionResponse[];
  /** Recurring entries of the month, by due date. */
  bills: MonthlyEntryResponse[];
}

export interface CategoryLimitResponse {
  categoryId: string;
  amountCents: number;
}

/** Limits in force this month; categories without a limit are left out. */
export type CategoryLimitsResponse = CategoryLimitResponse[];

export interface SetCategoryLimitRequest {
  /** null removes the limit from this month on. */
  amountCents: number | null;
}
