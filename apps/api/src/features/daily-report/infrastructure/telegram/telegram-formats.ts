import { APP_TIME_ZONE, formatMoney, YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { Money } from '../../../../shared/domain/money';

const CENTS_PER_REAL = 100;
const MINUS_SIGN = '−';
const WEEKDAY_SUFFIX = '-feira';
const UTC = 'UTC';

const WHOLE_REAIS = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const WHOLE_NUMBER = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const WEEKDAY = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: UTC });
const DAY_OF_LONG_MONTH = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: UTC,
});
const LONG_MONTH = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: UTC });
const SHORT_MONTH = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: UTC });
const TIME_IN_APP_ZONE = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: APP_TIME_ZONE,
});
const DAY_AND_MONTH_IN_APP_ZONE = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: APP_TIME_ZONE,
});

/** "R$ 54,90", or "− R$ 39,90" for a refund. */
export function formatSignedMoney(amount: Money): string {
  const formatted = formatMoney(Math.abs(amount.cents));
  return amount.cents < 0 ? `${MINUS_SIGN} ${formatted}` : formatted;
}

/** "R$ 4.320": the compact form for totals. */
export function formatWholeReais(amount: Money): string {
  return WHOLE_REAIS.format(toWholeReais(amount));
}

/** "1.000": whole reais next to a label that already says it. */
export function formatWholeNumber(amount: Money): string {
  return WHOLE_NUMBER.format(toWholeReais(amount));
}

/** "Segunda, 21 de dezembro". */
export function formatWeekdayHeading(date: CalendarDate): string {
  const day = toUtcDate(date.value);
  const weekday = capitalize(WEEKDAY.format(day).replace(WEEKDAY_SUFFIX, ''));
  return `${weekday}, ${DAY_OF_LONG_MONTH.format(day)}`;
}

/** "Dezembro". */
export function formatMonthName(month: YearMonth): string {
  return capitalize(LONG_MONTH.format(firstDayOf(month)));
}

/** "Jan". */
export function formatShortMonthName(month: YearMonth): string {
  return capitalize(SHORT_MONTH.format(firstDayOf(month)).replace('.', ''));
}

/** "às 07:02" on the same day, "ontem às 07:02" or "em 18/12 às 07:02". */
export function formatPastMoment(instant: Date, today: CalendarDate): string {
  const time = `às ${TIME_IN_APP_ZONE.format(instant)}`;
  const day = CalendarDate.fromInstant(instant, APP_TIME_ZONE);
  if (day.equals(today)) {
    return time;
  }
  if (day.equals(today.previousDay())) {
    return `ontem ${time}`;
  }
  return `em ${DAY_AND_MONTH_IN_APP_ZONE.format(instant)} ${time}`;
}

/** Telegram's HTML mode reads only these three characters as markup. */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Rounded here, half up, so the formatter never decides how to round the cents.
function toWholeReais(amount: Money): number {
  return Math.round(amount.cents / CENTS_PER_REAL);
}

function firstDayOf(month: YearMonth): Date {
  return toUtcDate(`${month.toString()}-01`);
}

function toUtcDate(calendarDate: string): Date {
  return new Date(`${calendarDate}T00:00:00.000Z`);
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
