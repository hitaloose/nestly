import { TZDate } from '@date-fns/tz';
import { YearMonth } from '@nestly/shared';
import { format, isValid, parse } from 'date-fns';
import { InvalidCalendarDateError } from './transaction-errors';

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

  equals(other: CalendarDate): boolean {
    return this.value === other.value;
  }
}

// Formatting back rejects dates date-fns would otherwise accept loosely, such as single-digit days.
function isExistingDate(raw: string): boolean {
  const date = parse(raw, CALENDAR_DATE_FORMAT, new Date(0));
  return isValid(date) && format(date, CALENDAR_DATE_FORMAT) === raw;
}
