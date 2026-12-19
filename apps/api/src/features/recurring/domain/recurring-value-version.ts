import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';

export interface RecurringValueVersion {
  readonly amount: Money;
  readonly effectiveFrom: YearMonth;
}
