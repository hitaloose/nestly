import { formatWholeNumber, formatWholeReais } from '../../../shared/lib/money';

/** "R$ 1.104 / 1.200": the compact form the Hoje screen fits next to a category name. */
export function formatLimitUsage(spentCents: number, limitCents: number): string {
  return `${formatWholeReais(spentCents)} / ${formatWholeNumber(limitCents)}`;
}
