import { formatMoney } from '@nestly/shared';
import { DomainError } from './domain-error';

const FULL_PERCENTAGE = 100;

export class InvalidMoneyError extends DomainError {
  constructor(cents: number) {
    super(`Money must be integer cents, received ${cents}`);
  }
}

export class Money {
  private constructor(readonly cents: number) {}

  static fromCents(cents: number): Money {
    if (!Number.isInteger(cents)) {
      throw new InvalidMoneyError(cents);
    }
    return new Money(cents);
  }

  static zero(): Money {
    return new Money(0);
  }

  static sum(amounts: readonly Money[]): Money {
    return amounts.reduce((total, amount) => total.add(amount), Money.zero());
  }

  add(other: Money): Money {
    return new Money(this.cents + other.cents);
  }

  subtract(other: Money): Money {
    return new Money(this.cents - other.cents);
  }

  isLessThan(other: Money): boolean {
    return this.cents < other.cents;
  }

  isGreaterThan(other: Money): boolean {
    return this.cents > other.cents;
  }

  equals(other: Money): boolean {
    return this.cents === other.cents;
  }

  percentageOf(total: Money): number {
    if (total.cents === 0) {
      throw new RangeError('Cannot compute a percentage of zero');
    }
    return (this.cents / total.cents) * FULL_PERCENTAGE;
  }

  format(): string {
    return formatMoney(this.cents);
  }
}
