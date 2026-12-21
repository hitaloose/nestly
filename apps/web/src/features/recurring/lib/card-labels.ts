import type { CardResponse, RecurringCardResponse } from '@nestly/shared';

const SEPARATOR = ' · ';

/** "Nubank", or "Nubank · Ultravioleta" when the bank has more than one card. */
export function cardLabel(card: CardResponse, cards: readonly CardResponse[]): string {
  const sameBank = cards.filter(({ institution }) => institution === card.institution);
  return sameBank.length > 1 ? [card.institution, card.name].join(SEPARATOR) : card.institution;
}

/** How the app finds the charge of an expense on its card, or what it needs to start doing so. */
export function chargeRecognitionLabel(card: RecurringCardResponse): string {
  const place = `Cai no ${card.institution}.`;
  return card.merchantName
    ? `${place} O app reconhece a cobrança por ${card.merchantName}.`
    : `${place} Vincule a 1ª cobrança em Contas do mês para o app reconhecer as próximas.`;
}

export function dueDayFieldLabel(isOnCard: boolean): string {
  return isOnCard ? 'Cobra todo dia' : 'Vence todo dia';
}
