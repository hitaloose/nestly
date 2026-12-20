import { Money } from '../../../shared/domain/money';

/** A purchase or a recurring entry, as it weighs in the budget. */
export interface SpendingItem {
  /** null for a purchase still without a category. */
  categoryId: string | null;
  amount: Money;
}

export interface CategorySpending {
  byCategory: ReadonlyMap<string, Money>;
  uncategorized: Money;
}

export function sumSpendingByCategory(items: readonly SpendingItem[]): CategorySpending {
  const byCategory = new Map<string, Money>();
  let uncategorized = Money.zero();
  for (const { categoryId, amount } of items) {
    if (categoryId === null) {
      uncategorized = uncategorized.add(amount);
      continue;
    }
    byCategory.set(categoryId, (byCategory.get(categoryId) ?? Money.zero()).add(amount));
  }
  return { byCategory, uncategorized };
}
