import { TZDate } from '@date-fns/tz';

const YEAR_MONTH_PATTERN = /^(\d{4})-(\d{2})$/;
const MONTHS_IN_YEAR = 12;
const FIRST_MONTH = 1;

export class InvalidYearMonthError extends Error {
  constructor(value: string) {
    super(`Invalid year-month: "${value}"`);
    this.name = 'InvalidYearMonthError';
  }
}

export class YearMonth {
  private constructor(
    readonly year: number,
    readonly month: number,
  ) {}

  static of(year: number, month: number): YearMonth {
    if (!Number.isInteger(year) || !isValidMonth(month)) {
      throw new InvalidYearMonthError(`${year}-${month}`);
    }
    return new YearMonth(year, month);
  }

  static parse(value: string): YearMonth {
    const match = YEAR_MONTH_PATTERN.exec(value);
    if (!match) {
      throw new InvalidYearMonthError(value);
    }
    return YearMonth.of(Number(match[1]), Number(match[2]));
  }

  static fromDate(date: Date, timeZone: string): YearMonth {
    const zoned = new TZDate(date, timeZone);
    return YearMonth.of(zoned.getFullYear(), zoned.getMonth() + 1);
  }

  plusMonths(amount: number): YearMonth {
    const zeroBasedTotal = this.toMonthIndex() + amount;
    const year = Math.floor(zeroBasedTotal / MONTHS_IN_YEAR);
    const month = zeroBasedTotal - year * MONTHS_IN_YEAR + FIRST_MONTH;
    return YearMonth.of(year, month);
  }

  next(): YearMonth {
    return this.plusMonths(1);
  }

  previous(): YearMonth {
    return this.plusMonths(-1);
  }

  compareTo(other: YearMonth): number {
    return this.toMonthIndex() - other.toMonthIndex();
  }

  isBefore(other: YearMonth): boolean {
    return this.compareTo(other) < 0;
  }

  isAfter(other: YearMonth): boolean {
    return this.compareTo(other) > 0;
  }

  equals(other: YearMonth): boolean {
    return this.compareTo(other) === 0;
  }

  toString(): string {
    return `${this.year}-${String(this.month).padStart(2, '0')}`;
  }

  private toMonthIndex(): number {
    return this.year * MONTHS_IN_YEAR + (this.month - FIRST_MONTH);
  }
}

function isValidMonth(month: number): boolean {
  return Number.isInteger(month) && month >= FIRST_MONTH && month <= MONTHS_IN_YEAR;
}
