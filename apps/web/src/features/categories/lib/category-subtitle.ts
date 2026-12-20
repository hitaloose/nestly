import { formatMoney } from '@nestly/shared';
import { learnedMerchantsLabel } from './learned-merchants-label';

const SEPARATOR = ' · ';

interface CategorySubtitleInput {
  archived: boolean;
  /** The limit in force this month; null when it has none. */
  limitCents: number | null;
  learnedMerchantCount: number;
}

/** "Limite R$ 1.200,00 · 6 lojas aprendidas"; an archived category cannot have a limit. */
export function categorySubtitle(input: CategorySubtitleInput): string | null {
  const parts = [
    input.archived ? null : limitLabel(input.limitCents),
    learnedMerchantsLabel(input.learnedMerchantCount),
  ].filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(SEPARATOR) : null;
}

function limitLabel(limitCents: number | null): string {
  return limitCents === null ? 'Sem limite' : `Limite ${formatMoney(limitCents)}`;
}
