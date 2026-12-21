import { formatMoney, type CategoryAllowanceResponse } from '@nestly/shared';

export interface AllowanceText {
  available: string;
  /** null when there is nothing left to spread over the days. */
  pace: string | null;
}

/** "Disponível R$ 330,00" and "R$ 210,00 por semana · R$ 30,00 por dia". */
export function describeAllowance({
  availableCents,
  perWeekCents,
  perDayCents,
}: CategoryAllowanceResponse): AllowanceText {
  if (availableCents < 0) {
    return { available: `Passou ${formatMoney(-availableCents)} do limite`, pace: null };
  }
  return {
    available: `Disponível ${formatMoney(availableCents)}`,
    pace:
      availableCents === 0
        ? null
        : `${formatMoney(perWeekCents)} por semana · ${formatMoney(perDayCents)} por dia`,
  };
}
