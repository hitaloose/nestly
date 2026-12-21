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
  /** The purchase that paid this entry, so the budget does not count the bill twice. */
  paidByTransactionId: string | null;
  /** The user took the purchase off this entry, so only the user links another one. */
  autoLinkBlocked: boolean;
}

export class MonthlyEntry {
  readonly id: string;
  readonly recurringExpenseId: string;
  readonly month: YearMonth;
  readonly expected: Money;
  private actualAmount: Money | null;
  private paymentTransactionId: string | null;

  private isAutoLinkBlocked: boolean;

  private constructor(props: MonthlyEntryProps) {
    this.id = props.id;
    this.recurringExpenseId = props.recurringExpenseId;
    this.month = props.month;
    this.expected = props.expected;
    this.actualAmount = props.actual;
    this.paymentTransactionId = props.paidByTransactionId;
    this.isAutoLinkBlocked = props.autoLinkBlocked;
  }

  static create(props: NewMonthlyEntryProps): MonthlyEntry {
    return new MonthlyEntry({
      ...props,
      actual: null,
      paidByTransactionId: null,
      autoLinkBlocked: false,
    });
  }

  static restore(props: MonthlyEntryProps): MonthlyEntry {
    return new MonthlyEntry(props);
  }

  get actual(): Money | null {
    return this.actualAmount;
  }

  get paidByTransactionId(): string | null {
    return this.paymentTransactionId;
  }

  get autoLinkBlocked(): boolean {
    return this.isAutoLinkBlocked;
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

  linkPayment(transactionId: string): void {
    this.paymentTransactionId = transactionId;
  }

  unlinkPayment(): void {
    this.isAutoLinkBlocked ||= this.paymentTransactionId !== null;
    this.paymentTransactionId = null;
  }

  // An open entry was not paid, so no purchase can have paid it.
  reopen(): void {
    this.actualAmount = null;
    this.unlinkPayment();
  }
}
