import {
  ESTIMATED_AVERAGE_MONTHS,
  YearMonth,
  type RecurringExpenseResponse,
  type RecurringValueVersionResponse,
} from '@nestly/shared';
import { formatMonthLabel } from '../../../shared/lib/dates';

const SEPARATOR = ' · ';
const DAY_DIGITS = 2;
const FULL_PERCENTAGE = 100;
const percentFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'always',
});

/** "Moradia · dia 05 · desde Mar 2026", or the average note for an estimated expense. */
export function recurringSubtitle(expense: RecurringExpenseResponse): string {
  const parts = [
    expense.category.name,
    ...(expense.card ? [expense.card.institution] : []),
    dueDayLabel(expense.dueDay),
    ...periodParts(expense),
  ];
  return parts.join(SEPARATOR);
}

export function dueDayLabel(dueDay: number): string {
  return `dia ${String(dueDay).padStart(DAY_DIGITS, '0')}`;
}

function periodParts(expense: RecurringExpenseResponse): string[] {
  if (expense.kind === 'estimated') {
    return [`média dos últimos ${ESTIMATED_AVERAGE_MONTHS} meses`];
  }
  const since = `desde ${monthLabel(expense.startMonth)}`;
  return expense.endMonth ? [since, `até ${monthLabel(expense.endMonth)}`] : [since];
}

/** "Jan 2025 – Fev 2026", "Mar 2026 – atual" or "A partir de Mar 2027". */
export function valueVersionPeriod(
  version: RecurringValueVersionResponse,
  currentMonth: YearMonth,
): string {
  const from = monthLabel(version.effectiveFrom);
  if (version.effectiveUntil) {
    return `${from} – ${monthLabel(version.effectiveUntil)}`;
  }
  return YearMonth.parse(version.effectiveFrom).isAfter(currentMonth)
    ? `A partir de ${from}`
    : `${from} – atual`;
}

export function isVersionInForce(
  version: RecurringValueVersionResponse,
  currentMonth: YearMonth,
): boolean {
  const startsLater = YearMonth.parse(version.effectiveFrom).isAfter(currentMonth);
  const endedBefore =
    version.effectiveUntil !== null &&
    YearMonth.parse(version.effectiveUntil).isBefore(currentMonth);
  return !startsLater && !endedBefore;
}

/** "+8,3%". */
export function percentChangeLabel(fromCents: number, toCents: number): string {
  return `${percentFormatter.format(((toCents - fromCents) / fromCents) * FULL_PERCENTAGE)}%`;
}

export function monthLabel(yearMonth: string): string {
  return formatMonthLabel(YearMonth.parse(yearMonth));
}
