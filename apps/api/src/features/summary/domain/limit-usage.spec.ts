import { BudgetStatus } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { LimitUsage, sortByLimitUsage } from './limit-usage';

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

describe('sortByLimitUsage', () => {
  it('keeps every category, however far from its limit', () => {
    const rows = [
      row('Transporte', [20000, 60000], 'normal'),
      row('Mercado', [110400, 120000], 'near_limit'),
      row('Lazer', [43200, 40000], 'over_limit'),
      row('Pets', [0, 10000], 'normal'),
    ];

    expect(namesOf(sortByLimitUsage(rows))).toEqual(['Lazer', 'Mercado', 'Transporte', 'Pets']);
  });

  it('takes a zero limit without spending as not used', () => {
    const rows = [row('Pets', [0, 0], 'normal'), row('Mercado', [100, 10000], 'normal')];

    expect(namesOf(sortByLimitUsage(rows))).toEqual(['Mercado', 'Pets']);
  });

  it('shows the categories over the limit first, then by the share of the limit used', () => {
    const rows = [
      row('Restaurantes', [48600, 60000], 'near_limit'),
      row('Mercado', [110400, 120000], 'near_limit'),
      row('Saúde', [31000, 30000], 'over_limit'),
      row('Lazer', [60000, 40000], 'over_limit'),
    ];

    expect(namesOf(sortByLimitUsage(rows))).toEqual(['Lazer', 'Saúde', 'Mercado', 'Restaurantes']);
  });

  it('takes a zero limit with spending as the most used', () => {
    const rows = [row('Lazer', [60000, 40000], 'over_limit'), row('Pets', [100, 0], 'over_limit')];

    expect(namesOf(sortByLimitUsage(rows))).toEqual(['Pets', 'Lazer']);
  });

  it('keeps the given order when the share used is the same', () => {
    const rows = [
      row('Mercado', [90000, 100000], 'near_limit'),
      row('Lazer', [36000, 40000], 'near_limit'),
    ];

    expect(namesOf(sortByLimitUsage(rows))).toEqual(['Mercado', 'Lazer']);
  });
});
