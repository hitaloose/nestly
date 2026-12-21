import { BudgetStatus } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';

/** What ordering the categories by their limit needs from a budget row. */
export interface LimitUsage {
  status: BudgetStatus | null;
  spent: Money;
  limit: Money | null;
}

/** Categories over their limit first, then by the share of the limit used. */
export function sortByLimitUsage<R extends LimitUsage>(rows: readonly R[]): R[] {
  return [...rows].sort(
    (first, second) => overFirst(first, second) || compareShareUsed(first, second),
  );
}

function overFirst(first: LimitUsage, second: LimitUsage): number {
  return Number(second.status === 'over_limit') - Number(first.status === 'over_limit');
}

// Two infinite shares are equal, but subtracting them would not be zero.
function compareShareUsed(first: LimitUsage, second: LimitUsage): number {
  const [firstShare, secondShare] = [shareUsedOf(first), shareUsedOf(second)];
  return firstShare === secondShare ? 0 : secondShare - firstShare;
}

// Only a ratio for ordering, never shown or summed, so a float is fine here.
function shareUsedOf({ spent, limit }: LimitUsage): number {
  if (!limit || limit.cents === 0) {
    return spent.isGreaterThan(Money.zero()) ? Number.POSITIVE_INFINITY : 0;
  }
  return spent.cents / limit.cents;
}
