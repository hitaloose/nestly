import {
  formatMoney,
  type MonthlyEntryListResponse,
  type MonthlyEntryResponse,
} from '@nestly/shared';
import { formatDayAndMonth } from '../../../shared/lib/dates';

const SEPARATOR = ' · ';
const KIND_LABELS = { fixed: 'Fixa', estimated: 'Estimada' } as const;

/** "Estimada · vence 20/12" or "Fixa · venceu 05/12", compared with today (YYYY-MM-DD). */
export function openBillSubtitle(entry: MonthlyEntryResponse, today: string): string {
  return [KIND_LABELS[entry.kind], dueLabel(entry.dueDate, today)].join(SEPARATOR);
}

/** "Fixa · venceu 05/12" or, for an estimated bill, what had been expected. */
export function settledBillSubtitle(entry: MonthlyEntryResponse, today: string): string {
  if (entry.kind === 'fixed') {
    return openBillSubtitle(entry, today);
  }
  return ['Acertada', `média era ≈ ${formatMoney(entry.expectedCents)}`].join(SEPARATOR);
}

/** "≈ R$ 230,00" while an estimated bill is still open, the exact value otherwise. */
export function billAmountLabel(entry: MonthlyEntryResponse): string {
  const amount = formatMoney(entry.actualCents ?? entry.expectedCents);
  return entry.kind === 'estimated' && entry.actualCents === null ? `≈ ${amount}` : amount;
}

/** "em 4 contas · 2 para acertar". */
export function billsCountLabel(month: MonthlyEntryListResponse): string {
  const count = month.entries.length;
  const bills = `em ${count} ${count === 1 ? 'conta' : 'contas'}`;
  return month.openCount > 0 ? `${bills}${SEPARATOR}${month.openCount} para acertar` : bills;
}

function dueLabel(dueDate: string, today: string): string {
  const verb = dueDate < today ? 'venceu' : 'vence';
  return `${verb} ${formatDayAndMonth(dueDate)}`;
}
