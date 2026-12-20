import { BudgetStatus, NEAR_LIMIT_PERCENTAGE } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';

const FULL_PERCENTAGE = 100;

export function budgetStatusOf(spent: Money, limit: Money): BudgetStatus {
  if (!spent.isGreaterThan(Money.zero())) {
    return 'normal';
  }
  // Any spending goes over a zero limit; there is no percentage of zero.
  if (limit.equals(Money.zero())) {
    return 'over_limit';
  }
  return statusForPercentage(spent.percentageOf(limit));
}

function statusForPercentage(percentage: number): BudgetStatus {
  if (percentage > FULL_PERCENTAGE) {
    return 'over_limit';
  }
  return percentage >= NEAR_LIMIT_PERCENTAGE ? 'near_limit' : 'normal';
}
