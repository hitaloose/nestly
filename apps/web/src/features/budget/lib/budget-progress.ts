import type { BudgetStatus, CategoryBudgetResponse } from '@nestly/shared';
import type { ProgressTone } from '../../../shared/ui/ProgressBar';

const FULL_PERCENTAGE = 100;

const TONE_BY_STATUS: Record<BudgetStatus, ProgressTone> = {
  normal: 'primary',
  near_limit: 'warning',
  over_limit: 'danger',
};

/** Share of the limit already spent; a zero limit is full as soon as anything is spent. */
export function progressOf({
  spentCents,
  limitCents,
}: Pick<CategoryBudgetResponse, 'spentCents' | 'limitCents'>): number {
  if (!limitCents) {
    return spentCents > 0 ? FULL_PERCENTAGE : 0;
  }
  return (spentCents / limitCents) * FULL_PERCENTAGE;
}

export function toneOf(status: BudgetStatus): ProgressTone {
  return TONE_BY_STATUS[status];
}
