import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { ReportMonth } from '../../domain/daily-report';

export const MONTH_LIMITS_READER = Symbol('MonthLimitsReader');

export interface CurrentMonth {
  today: CalendarDate;
  month: ReportMonth;
}

export interface MonthLimitsReader {
  /** What the current month spent and what each limited category can still spend. */
  currentMonth(): Promise<CurrentMonth>;
}
