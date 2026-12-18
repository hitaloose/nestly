import { aTransaction } from '../testing/transaction-builders';
import { groupByDay } from './group-by-day';

describe('groupByDay', () => {
  it('keeps the order of the days and of the transactions inside each day', () => {
    const ifood = aTransaction({ occurredOn: '2026-12-17', amountCents: 6490 });
    const shell = aTransaction({ occurredOn: '2026-12-17', amountCents: 10000 });
    const carrefour = aTransaction({ occurredOn: '2026-12-16', amountCents: 24830 });

    const days = groupByDay([ifood, shell, carrefour]);

    expect(days).toEqual([
      { date: '2026-12-17', totalCents: 16490, transactions: [ifood, shell] },
      { date: '2026-12-16', totalCents: 24830, transactions: [carrefour] },
    ]);
  });

  it('subtracts refunds from the day total', () => {
    const days = groupByDay([
      aTransaction({ amountCents: 10000 }),
      aTransaction({ amountCents: -2500 }),
    ]);

    expect(days[0]?.totalCents).toBe(7500);
  });

  it('answers no days without transactions', () => {
    expect(groupByDay([])).toEqual([]);
  });
});
