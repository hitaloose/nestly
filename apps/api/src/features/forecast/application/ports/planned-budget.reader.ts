import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';

export const PLANNED_BUDGET_READER = Symbol('PlannedBudgetReader');

export interface PlannedBudgetReader {
  /** The month's planned budget, as Orçamento shows it; null when no category has a limit. */
  plannedIn(month: YearMonth): Promise<Money | null>;
}
