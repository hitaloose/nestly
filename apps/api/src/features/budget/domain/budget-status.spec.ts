import { Money } from '../../../shared/domain/money';
import { budgetStatusOf } from './budget-status';

const cents = (value: number) => Money.fromCents(value);

describe('budgetStatusOf', () => {
  it.each([
    [0, 10000, 'normal'],
    [7999, 10000, 'normal'],
    [8000, 10000, 'near_limit'],
    [10000, 10000, 'near_limit'],
    [10001, 10000, 'over_limit'],
  ])('is %s spent of %s → %s', (spent, limit, status) => {
    expect(budgetStatusOf(cents(spent), cents(limit))).toBe(status);
  });

  it('is normal when refunds leave the spending negative', () => {
    expect(budgetStatusOf(cents(-5000), cents(10000))).toBe('normal');
  });

  it('goes over a zero limit with any spending, and stays normal without it', () => {
    expect(budgetStatusOf(cents(1), cents(0))).toBe('over_limit');
    expect(budgetStatusOf(cents(0), cents(0))).toBe('normal');
  });
});
