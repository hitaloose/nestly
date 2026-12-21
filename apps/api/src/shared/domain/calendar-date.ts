import { TZDate } from '@date-fns/tz';
import { YearMonth } from '@nestly/shared';
import { differenceInCalendarDays, endOfMonth, format, isValid, parse, subDays } from 'date-fns';
import { DomainError } from './domain-error';

export class InvalidCalendarDateError extends DomainError {
  constructor(raw: string) {
    super(`Date must be a valid YYYY-MM-DD value, received "${raw}"`);
  }
}

const YEAR_MONTH_LENGTH = 'YYYY-MM'.length;
const CALENDAR_DATE_FORMAT = 'yyyy-MM-dd';
const DAY_START = 'YYYY-MM-'.length;
const DATE_PART_LENGTH = 2;

export class CalendarDate {
  private constructor(readonly value: string) {}

  static parse(raw: string): CalendarDate {
    if (!isExistingDate(raw)) {
      throw new InvalidCalendarDateError(raw);
    }
    return new CalendarDate(raw);
  }

  static fromInstant(instant: Date, timeZone: string): CalendarDate {
    return new CalendarDate(format(new TZDate(instant, timeZone), CALENDAR_DATE_FORMAT));
  }

  /** The given day of the month; a day past the end of a shorter month falls on its last day. */
  static inMonth(month: YearMonth, day: number): CalendarDate {
    const clampedDay = Math.min(day, daysIn(month));
    return CalendarDate.parse(
      `${month.toString()}-${String(clampedDay).padStart(DATE_PART_LENGTH, '0')}`,
    );
  }

  get day(): number {
    return Number(this.value.slice(DAY_START));
  }

  get yearMonth(): YearMonth {
    return YearMonth.parse(this.value.slice(0, YEAR_MONTH_LENGTH));
  }

  previousDay(): CalendarDate {
    return new CalendarDate(format(subDays(this.toDate(), 1), CALENDAR_DATE_FORMAT));
  }

  /** Days after this one until the end of its month. */
  daysLeftInMonth(): number {
    const date = this.toDate();
    return differenceInCalendarDays(endOfMonth(date), date);
  }

  // YYYY-MM-DD sorts as text in date order.
  isBefore(other: CalendarDate): boolean {
    return this.value < other.value;
  }

  /** Days between the two dates, whichever comes first. */
  daysApartFrom(other: CalendarDate): number {
    return Math.abs(differenceInCalendarDays(this.toDate(), other.toDate()));
  }

  equals(other: CalendarDate): boolean {
    return this.value === other.value;
  }

  private toDate(): Date {
    return parseCalendarDate(this.value);
  }
}

// Day 0 of the following month is the last day of this one.
function daysIn(month: YearMonth): number {
  return new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
}

// Formatting back rejects dates date-fns would otherwise accept loosely, such as single-digit days.
function isExistingDate(raw: string): boolean {
  const date = parseCalendarDate(raw);
  return isValid(date) && format(date, CALENDAR_DATE_FORMAT) === raw;
}

function parseCalendarDate(raw: string): Date {
  return parse(raw, CALENDAR_DATE_FORMAT, new Date(0));
}
