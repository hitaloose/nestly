import type { ForecastCardBillResponse, ForecastMonthResponse } from '@nestly/shared';
import { formatDayAndMonth } from '../../../shared/lib/dates';
import { formatWholeNumber } from '../../../shared/lib/money';

const FULL_PERCENTAGE = 100;
const NAMES_SHOWN = 3;
const BREAKDOWN_SEPARATOR = ' · ';
const NAME_LIST = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' });

export type ForecastPart = 'cards' | 'fixed' | 'estimated';

export interface CompositionShare {
  part: ForecastPart;
  label: string;
  percentage: number;
}

interface PartAmount {
  part: ForecastPart;
  label: string;
  cents: number;
}

/** "Cartões 1.641 · fixas 1.950 · estimadas 325", for a month shown closed. */
export function formatMonthBreakdown(month: ForecastMonthResponse): string {
  const parts = positivePartsOf(month).map(
    ({ label, cents }) => `${label} ${formatWholeNumber(cents)}`,
  );
  if (parts.length === 0) {
    return 'Nada previsto';
  }
  return capitalize(parts.join(BREAKDOWN_SEPARATOR));
}

/** "Aluguel, Internet, Condomínio e mais 2". */
export function formatChargeNames(names: readonly string[]): string {
  if (names.length <= NAMES_SHOWN) {
    return NAME_LIST.format(names);
  }
  const hidden = names.length - NAMES_SHOWN;
  return `${names.slice(0, NAMES_SHOWN).join(', ')} e mais ${hidden}`;
}

/** The share of the month each part takes, for the composition bar. */
export function compositionOf(month: ForecastMonthResponse): CompositionShare[] {
  const parts = positivePartsOf(month);
  const total = parts.reduce((sum, { cents }) => sum + cents, 0);
  return parts.map(({ part, label, cents }) => ({
    part,
    label,
    percentage: Math.round((cents / total) * FULL_PERCENTAGE),
  }));
}

/** "Composição: cartões 42%, fixas 50%, estimadas 8%". */
export function describeComposition(shares: readonly CompositionShare[]): string {
  const described = shares.map(({ label, percentage }) => `${label} ${percentage}%`);
  return `Composição: ${described.join(', ')}`;
}

/** "Fatura Nubank", plus the card name when the bank has more than one card in the month. */
export function titlesOfBills(bills: readonly ForecastCardBillResponse[]): string[] {
  return bills.map((bill) => {
    const sameBank = bills.filter(({ institution }) => institution === bill.institution);
    const title = `Fatura ${bill.institution}`;
    return sameBank.length > 1 ? `${title} · ${bill.accountName}` : title;
  });
}

/** "Fecha 03/01 · vence 10/01". */
export function formatBillDates({ closingDate, dueDate }: ForecastCardBillResponse): string {
  if (!dueDate) {
    return 'Datas ainda desconhecidas';
  }
  const due = formatDayAndMonth(dueDate);
  return closingDate ? `Fecha ${formatDayAndMonth(closingDate)} · vence ${due}` : `Vence ${due}`;
}

/** "12 compras no cartão". */
export function formatDeductedPurchases(count: number): string {
  return `${count} ${count === 1 ? 'compra' : 'compras'} no cartão`;
}

function positivePartsOf(month: ForecastMonthResponse): PartAmount[] {
  const parts: PartAmount[] = [
    { part: 'cards', label: cardsLabelOf(month), cents: month.cards.totalCents },
    { part: 'fixed', label: 'fixas', cents: month.fixed.totalCents },
    { part: 'estimated', label: 'estimadas', cents: month.estimated.totalCents },
  ];
  return parts.filter(({ cents }) => cents > 0);
}

// A later month's bills hold only installments the cards already owe, so that is what it costs.
function cardsLabelOf(month: ForecastMonthResponse): string {
  const onlyInstallments = month.cards.bills.every((bill) => bill.projected);
  return onlyInstallments ? 'parcelas' : 'cartões';
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
