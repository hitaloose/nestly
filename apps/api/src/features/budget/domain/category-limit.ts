import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { InvalidLimitAmountError } from './budget-errors';

export interface CategoryLimitProps {
  categoryId: string;
  /** The first month this version applies to; it lasts until the next version. */
  effectiveFrom: YearMonth;
  /** null removes the limit from effectiveFrom on. */
  amount: Money | null;
}

/** One version of a category's monthly limit; past months keep the version they had. */
export class CategoryLimit {
  readonly categoryId: string;
  readonly effectiveFrom: YearMonth;
  readonly amount: Money | null;

  private constructor(props: CategoryLimitProps) {
    this.categoryId = props.categoryId;
    this.effectiveFrom = props.effectiveFrom;
    this.amount = props.amount;
  }

  static create(props: CategoryLimitProps): CategoryLimit {
    if (props.amount?.isLessThan(Money.zero())) {
      throw new InvalidLimitAmountError(props.amount.cents);
    }
    return new CategoryLimit(props);
  }

  static restore(props: CategoryLimitProps): CategoryLimit {
    return new CategoryLimit(props);
  }
}

/** The limit of one category in a month, from its versions; null when it has none. */
export function limitInForce(versions: readonly CategoryLimit[], month: YearMonth): Money | null {
  const started = versions.filter((version) => !version.effectiveFrom.isAfter(month));
  const latest = started.sort((first, second) =>
    second.effectiveFrom.compareTo(first.effectiveFrom),
  )[0];
  return latest?.amount ?? null;
}

/** The limit in force of every category that has one in the month. */
export function limitsInForceByCategory(
  limits: readonly CategoryLimit[],
  month: YearMonth,
): Map<string, Money> {
  const inForce = new Map<string, Money>();
  for (const [categoryId, versions] of groupByCategory(limits)) {
    const limit = limitInForce(versions, month);
    if (limit) {
      inForce.set(categoryId, limit);
    }
  }
  return inForce;
}

function groupByCategory(limits: readonly CategoryLimit[]): Map<string, CategoryLimit[]> {
  const groups = new Map<string, CategoryLimit[]>();
  for (const limit of limits) {
    groups.set(limit.categoryId, [...(groups.get(limit.categoryId) ?? []), limit]);
  }
  return groups;
}
