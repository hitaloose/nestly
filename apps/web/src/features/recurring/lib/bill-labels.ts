import {
  formatMoney,
  type MonthlyEntryListResponse,
  type MonthlyEntryResponse,
  type PaymentCandidateResponse,
  type RecurringCardResponse,
} from '@nestly/shared';
import { formatDayAndMonth } from '../../../shared/lib/dates';

const SEPARATOR = ' · ';
const EXPECTED_LABELS = { fixed: 'cadastrado', estimated: 'média era ≈' } as const;
const KIND_LABELS = { fixed: 'Fixa', estimated: 'Estimada' } as const;

/** "Estimada · vence 20/12" or "Fixa · venceu 05/12", compared with today (YYYY-MM-DD). */
export function openBillSubtitle(entry: MonthlyEntryResponse, today: string): string {
  return [KIND_LABELS[entry.kind], dueLabel(entry, today)].join(SEPARATOR);
}

/** "Fixa · venceu 05/12" or, for an estimated bill, what had been expected. */
export function settledBillSubtitle(entry: MonthlyEntryResponse, today: string): string {
  if (entry.card && entry.payment) {
    return chargedBillSubtitle(entry, entry.payment);
  }
  if (entry.kind === 'fixed') {
    return [KIND_LABELS.fixed, dueDateLabel(entry.dueDate, today)].join(SEPARATOR);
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

// The card may charge another amount than the registered one, such as after a raise.
function chargedBillSubtitle(
  entry: MonthlyEntryResponse,
  payment: PaymentCandidateResponse,
): string {
  const parts = [
    KIND_LABELS[entry.kind],
    `caiu no ${payment.institution} em ${formatDayAndMonth(payment.occurredOn)}`,
  ];
  if (entry.actualCents !== entry.expectedCents) {
    parts.push(`${EXPECTED_LABELS[entry.kind]} ${formatMoney(entry.expectedCents)}`);
  }
  return parts.join(SEPARATOR);
}

function dueLabel(entry: MonthlyEntryResponse, today: string): string {
  return entry.card ? chargeLabel(entry, entry.card, today) : dueDateLabel(entry.dueDate, today);
}

function chargeLabel(
  entry: MonthlyEntryResponse,
  card: RecurringCardResponse,
  today: string,
): string {
  const day = formatDayAndMonth(entry.dueDate);
  if (entry.dueDate >= today) {
    return `cai no ${card.institution} em ${day}`;
  }
  return entry.awaitingCharge
    ? `esperada no ${card.institution} desde ${day}`
    : `não caiu no ${card.institution} em ${day}`;
}

function dueDateLabel(dueDate: string, today: string): string {
  const verb = dueDate < today ? 'venceu' : 'vence';
  return `${verb} ${formatDayAndMonth(dueDate)}`;
}
