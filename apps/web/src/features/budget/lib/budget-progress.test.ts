import { aCategoryBudget } from '../testing/budget-builders';
import { progressOf, toneOf } from './budget-progress';

describe('progressOf', () => {
  it('is the share of the limit already spent', () => {
    expect(progressOf(aCategoryBudget({ spentCents: 110400, limitCents: 120000 }))).toBe(92);
  });

  it('is full when anything is spent against a zero limit, and empty otherwise', () => {
    expect(progressOf(aCategoryBudget({ spentCents: 1, limitCents: 0 }))).toBe(100);
    expect(progressOf(aCategoryBudget({ spentCents: 0, limitCents: 0 }))).toBe(0);
  });
});

describe('toneOf', () => {
  it.each([
    ['normal', 'primary'],
    ['near_limit', 'warning'],
    ['over_limit', 'danger'],
  ] as const)('shows a %s category in %s', (status, tone) => {
    expect(toneOf(status)).toBe(tone);
  });
});
