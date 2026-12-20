import { BudgetStatus } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { LimitUsage, selectNearLimit } from './near-limit';

interface Row extends LimitUsage {
  name: string;
}

function row(
  name: string,
  [spentCents, limitCents]: [number, number | null],
  status: BudgetStatus | null,
): Row {
  return {
    name,
    spent: Money.fromCents(spentCents),
    limit: limitCents === null ? null : Money.fromCents(limitCents),
    status,
  };
}

const namesOf = (rows: Row[]) => rows.map((selected) => selected.name);

describe('selectNearLimit', () => {
  it('keeps only the categories near or over their limit', () => {
    const rows = [
      row('Mercado', [110400, 120000], 'near_limit'),
      row('Transporte', [20000, 60000], 'normal'),
      row('Lazer', [43200, 40000], 'over_limit'),
      row('Compras', [50000, null], null),
    ];

    expect(namesOf(selectNearLimit(rows))).toEqual(['Lazer', 'Mercado']);
  });

  it('shows the categories over the limit first, then by the share of the limit used', () => {
    const rows = [
      row('Restaurantes', [48600, 60000], 'near_limit'),
      row('Mercado', [110400, 120000], 'near_limit'),
      row('Saúde', [31000, 30000], 'over_limit'),
      row('Lazer', [60000, 40000], 'over_limit'),
    ];

    expect(namesOf(selectNearLimit(rows))).toEqual(['Lazer', 'Saúde', 'Mercado', 'Restaurantes']);
  });

  it('takes a zero limit with spending as the most used', () => {
    const rows = [row('Lazer', [60000, 40000], 'over_limit'), row('Pets', [100, 0], 'over_limit')];

    expect(namesOf(selectNearLimit(rows))).toEqual(['Pets', 'Lazer']);
  });

  it('keeps the given order when the share used is the same', () => {
    const rows = [
      row('Mercado', [90000, 100000], 'near_limit'),
      row('Lazer', [36000, 40000], 'near_limit'),
    ];

    expect(namesOf(selectNearLimit(rows))).toEqual(['Mercado', 'Lazer']);
  });
});
