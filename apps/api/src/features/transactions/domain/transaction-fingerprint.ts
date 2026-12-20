import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import type { TransactionFacts } from './transaction';

/**
 * Pluggy may drop a transaction for a few days and send it back with another id,
 * so these facts, which the bank never changes, recognize it again.
 */
export class TransactionFingerprint {
  readonly accountId: string;
  readonly occurredOn: CalendarDate;
  readonly amount: Money;
  readonly description: string;
  readonly installmentNumber: number | null;

  private constructor(facts: TransactionFacts) {
    this.accountId = facts.accountId;
    this.occurredOn = facts.occurredOn;
    this.amount = facts.amount;
    this.description = facts.description;
    this.installmentNumber = facts.installment?.number ?? null;
  }

  static of(facts: TransactionFacts): TransactionFingerprint {
    return new TransactionFingerprint(facts);
  }

  equals(other: TransactionFingerprint): boolean {
    return (
      this.accountId === other.accountId &&
      this.occurredOn.equals(other.occurredOn) &&
      this.amount.equals(other.amount) &&
      this.description === other.description &&
      this.installmentNumber === other.installmentNumber
    );
  }
}
