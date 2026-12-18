import { InvalidInstallmentError } from './transaction-errors';

const FIRST_INSTALLMENT = 1;

export class Installment {
  private constructor(
    readonly number: number,
    readonly total: number,
  ) {}

  static create(number: number, total: number): Installment {
    if (!isValidInstallment(number, total)) {
      throw new InvalidInstallmentError(number, total);
    }
    return new Installment(number, total);
  }

  equals(other: Installment): boolean {
    return this.number === other.number && this.total === other.total;
  }
}

function isValidInstallment(number: number, total: number): boolean {
  return (
    Number.isInteger(number) &&
    Number.isInteger(total) &&
    number >= FIRST_INSTALLMENT &&
    number <= total
  );
}
