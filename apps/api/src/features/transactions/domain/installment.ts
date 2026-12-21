import { CalendarDate } from '../../../shared/domain/calendar-date';
import { InvalidInstallmentError } from './transaction-errors';

const FIRST_INSTALLMENT = 1;

export class Installment {
  private constructor(
    readonly number: number,
    readonly total: number,
    /** The day of the purchase, the same for all its installments, when the bank tells it. */
    readonly purchasedOn: CalendarDate | null,
  ) {}

  static create(
    number: number,
    total: number,
    purchasedOn: CalendarDate | null = null,
  ): Installment {
    if (!isValidInstallment(number, total)) {
      throw new InvalidInstallmentError(number, total);
    }
    return new Installment(number, total, purchasedOn);
  }

  equals(other: Installment): boolean {
    return (
      this.number === other.number &&
      this.total === other.total &&
      isSameDay(this.purchasedOn, other.purchasedOn)
    );
  }
}

function isSameDay(first: CalendarDate | null, second: CalendarDate | null): boolean {
  return first === null || second === null ? first === second : first.equals(second);
}

function isValidInstallment(number: number, total: number): boolean {
  return (
    Number.isInteger(number) &&
    Number.isInteger(total) &&
    number >= FIRST_INSTALLMENT &&
    number <= total
  );
}
