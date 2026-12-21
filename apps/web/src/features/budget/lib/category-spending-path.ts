import type { YearMonth } from '@nestly/shared';

/** The page with what makes up the total of a category in a month. */
export function categorySpendingPath(categoryId: string, month: YearMonth): string {
  return `/budget/categories/${categoryId}?month=${month.toString()}`;
}

export function uncategorizedSpendingPath(month: YearMonth): string {
  return `/budget/uncategorized?month=${month.toString()}`;
}
