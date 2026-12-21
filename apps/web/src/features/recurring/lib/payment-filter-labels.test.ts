import { YearMonth, type PaymentCandidateFilter } from '@nestly/shared';
import { paymentAmountsLabel, paymentPeriodLabel } from './payment-filter-labels';

const DECEMBER = YearMonth.parse('2026-12');
const FILTER: PaymentCandidateFilter = {
  from: '2026-11-01',
  to: '2027-01-31',
  minCents: 8400,
  maxCents: 15600,
};

describe('paymentPeriodLabel', () => {
  it('shows only day and month near the bill', () => {
    expect(paymentPeriodLabel(FILTER, DECEMBER)).toBe('01/11 a 31/01');
  });

  it('shows the years when the period goes further than the months next to the bill', () => {
    expect(paymentPeriodLabel({ ...FILTER, from: '2025-11-01' }, DECEMBER)).toBe(
      '01/11/2025 a 31/01/2027',
    );
  });
});

describe('paymentAmountsLabel', () => {
  it.each([
    [{}, 'R$ 84,00 a R$ 156,00'],
    [{ maxCents: null }, 'a partir de R$ 84,00'],
    [{ minCents: null }, 'até R$ 156,00'],
    [{ minCents: null, maxCents: null }, 'qualquer valor'],
  ])('describes %o as %s', (amounts, label) => {
    expect(paymentAmountsLabel({ ...FILTER, ...amounts }).replace(/\s/g, ' ')).toBe(label);
  });
});
