import { APP_TIME_ZONE, YearMonth } from '@nestly/shared';

const LOCALE = 'pt-BR';
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const ISO_DATE_IN_APP_ZONE = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const TIME_IN_APP_ZONE = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});
const DAY_AND_MONTH_IN_APP_ZONE = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
});
const FULL_DATE_IN_APP_ZONE = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
// Calendar dates (YYYY-MM-DD) have no zone; formatting them as UTC keeps the same day.
const SHORT_MONTH = new Intl.DateTimeFormat(LOCALE, { month: 'short', timeZone: 'UTC' });
const LONG_MONTH = new Intl.DateTimeFormat(LOCALE, { month: 'long', timeZone: 'UTC' });
const DAY_AND_MONTH = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
});

const DAY_NAMES_BY_OFFSET: Record<number, string> = { 0: 'Hoje', [-1]: 'Ontem' };
const MOMENT_NAMES_BY_OFFSET: Record<number, string> = { 0: 'hoje', 1: 'amanhã', [-1]: 'ontem' };

/** "Hoje, 17 dez", "Ontem, 16 dez", "1 dez" or "30 dez 2025". */
export function formatDayHeading(calendarDate: string, now: Date): string {
  const date = parseCalendarDate(calendarDate);
  const today = parseCalendarDate(localDateOf(now));
  const dayAndMonth = `${date.getUTCDate()} ${shortMonthOf(date)}`;
  const dayName = DAY_NAMES_BY_OFFSET[daysBetween(today, date)];
  if (dayName) {
    return `${dayName}, ${dayAndMonth}`;
  }
  const isSameYear = date.getUTCFullYear() === today.getUTCFullYear();
  return isSameYear ? dayAndMonth : `${dayAndMonth} ${date.getUTCFullYear()}`;
}

/** "Dez 2026". */
export function formatMonthLabel(month: YearMonth): string {
  const firstDay = parseCalendarDate(`${month.toString()}-01`);
  const monthName = shortMonthOf(firstDay);
  return `${monthName.charAt(0).toLocaleUpperCase(LOCALE)}${monthName.slice(1)} ${month.year}`;
}

/** The month of the instant in São Paulo. */
export function currentMonthOf(now: Date): YearMonth {
  return YearMonth.fromDate(now, APP_TIME_ZONE);
}

/** "dezembro". */
export function formatMonthName(month: YearMonth): string {
  return LONG_MONTH.format(parseCalendarDate(`${month.toString()}-01`));
}

/** "05/12" for 2026-12-05. */
export function formatDayAndMonth(calendarDate: string): string {
  return DAY_AND_MONTH.format(parseCalendarDate(calendarDate));
}

/** "hoje às 07:02", "amanhã às 07:00", "ontem às 19:30" or "10/12 às 07:00". */
export function formatRelativeMoment(isoInstant: string, now: Date): string {
  const instant = new Date(isoInstant);
  const offset = daysBetween(
    parseCalendarDate(localDateOf(now)),
    parseCalendarDate(localDateOf(instant)),
  );
  const day = MOMENT_NAMES_BY_OFFSET[offset] ?? DAY_AND_MONTH_IN_APP_ZONE.format(instant);
  return `${day} às ${TIME_IN_APP_ZONE.format(instant)}`;
}

/** "12/03/2027", in the app time zone. */
export function formatCalendarDate(isoInstant: string): string {
  return FULL_DATE_IN_APP_ZONE.format(new Date(isoInstant));
}

/** YYYY-MM-DD of the instant in the app time zone. */
export function localDateOf(instant: Date): string {
  return ISO_DATE_IN_APP_ZONE.format(instant);
}

function parseCalendarDate(calendarDate: string): Date {
  return new Date(`${calendarDate}T00:00:00.000Z`);
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MILLISECONDS_PER_DAY);
}

function shortMonthOf(date: Date): string {
  return SHORT_MONTH.format(date).replace('.', '');
}
