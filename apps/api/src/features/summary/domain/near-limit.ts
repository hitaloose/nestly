import { BudgetStatus } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';

/** What picking the categories near their limit needs from a budget row. */
export interface LimitUsage {
  status: BudgetStatus | null;
  spent: Money;
  limit: Money | null;
}

const ATTENTION_STATUSES: ReadonlySet<BudgetStatus | null> = new Set(['near_limit', 'over_limit']);

/** Categories near or over their limit: over first, then by the share of the limit used. */
export function selectNearLimit<R extends LimitUsage>(rows: readonly R[]): R[] {
  return rows
    .filter((row) => ATTENTION_STATUSES.has(row.status))
    .sort((first, second) => overFirst(first, second) || shareUsedOf(second) - shareUsedOf(first));
}

function overFirst(first: LimitUsage, second: LimitUsage): number {
  return Number(second.status === 'over_limit') - Number(first.status === 'over_limit');
}

// Only a ratio for ordering, never shown or summed, so a float is fine here.
function shareUsedOf({ spent, limit }: LimitUsage): number {
  if (!limit || limit.cents === 0) {
    return Number.POSITIVE_INFINITY;
  }
  return spent.cents / limit.cents;
}
