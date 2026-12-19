import { MonthlyEntryStatus, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { ensureNonNegativeAmount } from './recurring-amount';

export interface NewMonthlyEntryProps {
  id: string;
  recurringExpenseId: string;
  month: YearMonth;
  /** Copied from the recurring expense when the entry is generated; never changes afterwards. */
  expected: Money;
}

export interface MonthlyEntryProps extends NewMonthlyEntryProps {
  actual: Money | null;
}

export class MonthlyEntry {
  readonly id: string;
  readonly recurringExpenseId: string;
  readonly month: YearMonth;
  readonly expected: Money;
  private actualAmount: Money | null;

  private constructor(props: MonthlyEntryProps) {
    this.id = props.id;
    this.recurringExpenseId = props.recurringExpenseId;
    this.month = props.month;
    this.expected = props.expected;
    this.actualAmount = props.actual;
  }

  static create(props: NewMonthlyEntryProps): MonthlyEntry {
    return new MonthlyEntry({ ...props, actual: null });
  }

  static restore(props: MonthlyEntryProps): MonthlyEntry {
    return new MonthlyEntry(props);
  }

  get actual(): Money | null {
    return this.actualAmount;
  }

  get status(): MonthlyEntryStatus {
    return this.actualAmount === null ? 'open' : 'settled';
  }

  get isSettled(): boolean {
    return this.status === 'settled';
  }

  /** What this month weighs in totals: the real amount once known, the expected one until then. */
  get amountToCount(): Money {
    return this.actualAmount ?? this.expected;
  }

  settle(actual: Money): void {
    this.actualAmount = ensureNonNegativeAmount(actual);
  }

  settleAsExpected(): void {
    this.actualAmount = this.expected;
  }

  reopen(): void {
    this.actualAmount = null;
  }
}
