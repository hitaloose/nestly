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

  equals(other: CalendarDate): boolean {
    return this.value === other.value;
  }

  private toDate(): Date {
    return parseCalendarDate(this.value);
  }
}

// Formatting back rejects dates date-fns would otherwise accept loosely, such as single-digit days.
function isExistingDate(raw: string): boolean {
  const date = parseCalendarDate(raw);
  return isValid(date) && format(date, CALENDAR_DATE_FORMAT) === raw;
}

function parseCalendarDate(raw: string): Date {
  return parse(raw, CALENDAR_DATE_FORMAT, new Date(0));
}
