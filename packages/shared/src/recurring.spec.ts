import { defaultPaymentCandidateFilter } from './recurring';
import { YearMonth } from './year-month';

describe('defaultPaymentCandidateFilter', () => {
  it('covers the month before, the month of the bill and the month after', () => {
    expect(defaultPaymentCandidateFilter(YearMonth.parse('2026-12'), 12000)).toMatchObject({
      from: '2026-11-01',
      to: '2027-01-31',
    });
  });

  it('ends on the last day of a shorter month', () => {
    const { to } = defaultPaymentCandidateFilter(YearMonth.parse('2028-01'), 12000);

    expect(to).toBe('2028-02-29');
  });

  it('accepts amounts up to 30% away from the expected one', () => {
    expect(defaultPaymentCandidateFilter(YearMonth.parse('2026-12'), 12000)).toMatchObject({
      minCents: 8400,
      maxCents: 15600,
    });
  });

  it('rounds the amounts to the cent', () => {
    expect(defaultPaymentCandidateFilter(YearMonth.parse('2026-12'), 4499)).toMatchObject({
      minCents: 3149,
      maxCents: 5849,
    });
  });
});
