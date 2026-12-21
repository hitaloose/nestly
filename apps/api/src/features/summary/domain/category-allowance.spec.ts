import { Money } from '../../../shared/domain/money';
import { allowanceOf } from './category-allowance';

function allowance(limitCents: number, spentCents: number, daysToSpend: number) {
  const { available, perWeek, perDay } = allowanceOf(
    { limit: Money.fromCents(limitCents), spent: Money.fromCents(spentCents) },
    daysToSpend,
  );
  return { available: available.cents, perWeek: perWeek.cents, perDay: perDay.cents };
}

describe('allowanceOf', () => {
  it('spreads what is left of the limit over the days still to come', () => {
    expect(allowance(60000, 27000, 11)).toEqual({ available: 33000, perWeek: 21000, perDay: 3000 });
  });

  it('rounds down, so that following it never goes over the limit', () => {
    expect(allowance(10000, 0, 12)).toEqual({ available: 10000, perWeek: 5833, perDay: 833 });
  });

  it('gives the whole amount to the last week of the month', () => {
    expect(allowance(10000, 4000, 5)).toEqual({ available: 6000, perWeek: 6000, perDay: 1200 });
  });

  it('gives the whole amount to the last day of the month', () => {
    expect(allowance(10000, 4000, 1)).toEqual({ available: 6000, perWeek: 6000, perDay: 6000 });
  });

  it('allows nothing more once the limit is used up or exceeded', () => {
    expect(allowance(40000, 40000, 12)).toEqual({ available: 0, perWeek: 0, perDay: 0 });
    expect(allowance(40000, 43200, 12)).toEqual({ available: -3200, perWeek: 0, perDay: 0 });
  });

  it('adds the refunds to what is available', () => {
    expect(allowance(10000, -2000, 1).available).toBe(12000);
  });
});
