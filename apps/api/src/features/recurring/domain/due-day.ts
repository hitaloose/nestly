import { FIRST_DUE_DAY, LAST_DUE_DAY, YearMonth } from '@nestly/shared';
import { InvalidDueDayError } from './recurring-errors';

const DATE_PART_LENGTH = 2;

export class DueDay {
  private constructor(readonly value: number) {}

  static create(day: number): DueDay {
    if (!Number.isInteger(day) || day < FIRST_DUE_DAY || day > LAST_DUE_DAY) {
      throw new InvalidDueDayError(day);
    }
    return new DueDay(day);
  }

  /** The due date as YYYY-MM-DD; a day past the end of a shorter month falls on its last day. */
  dueDateIn(month: YearMonth): string {
    const day = Math.min(this.value, daysIn(month));
    return `${month.toString()}-${String(day).padStart(DATE_PART_LENGTH, '0')}`;
  }
}

// Day 0 of the following month is the last day of this one.
function daysIn(month: YearMonth): number {
  return new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
}
