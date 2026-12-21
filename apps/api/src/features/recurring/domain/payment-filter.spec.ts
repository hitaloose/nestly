import { PaymentCandidateFilter } from '@nestly/shared';
import { InvalidCalendarDateError } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { PaymentFilter } from './payment-filter';
import { InvalidPaymentFilterError } from './recurring-errors';

const FILTER: PaymentCandidateFilter = {
  from: '2026-11-01',
  to: '2027-01-31',
  minCents: 8400,
  maxCents: 15600,
};

function accepts(filter: Partial<PaymentCandidateFilter>, cents: number, occurredOn: string) {
  return PaymentFilter.of({ ...FILTER, ...filter }).accepts({
    id: 'purchase',
    amount: Money.fromCents(cents),
    occurredOn,
  });
}

describe('PaymentFilter', () => {
  it.each([
    ['2026-10-31', false],
    ['2026-11-01', true],
    ['2027-01-31', true],
    ['2027-02-01', false],
  ])('includes both ends of the period: %s is %s', (day, expected) => {
    expect(accepts({}, 12000, day)).toBe(expected);
  });

  it.each([
    [8399, false],
    [8400, true],
    [15600, true],
    [15601, false],
  ])('includes both ends of the amounts: %i is %s', (cents, expected) => {
    expect(accepts({}, cents, '2026-12-05')).toBe(expected);
  });

  it('has no limit where no amount is given', () => {
    expect(accepts({ minCents: null }, 1, '2026-12-05')).toBe(true);
    expect(accepts({ maxCents: null }, 9999999, '2026-12-05')).toBe(true);
  });

  it('allows a single day and a single amount', () => {
    const exact = { from: '2026-12-05', to: '2026-12-05', minCents: 12000, maxCents: 12000 };

    expect(accepts(exact, 12000, '2026-12-05')).toBe(true);
  });

  it.each([
    { from: '2027-02-01', to: '2027-01-31' },
    { minCents: 15601, maxCents: 15600 },
  ])('refuses a filter that ends before it starts: %o', (inverted) => {
    expect(() => PaymentFilter.of({ ...FILTER, ...inverted })).toThrow(InvalidPaymentFilterError);
  });

  it('refuses a day that does not exist', () => {
    expect(() => PaymentFilter.of({ ...FILTER, from: '2026-02-30' })).toThrow(
      InvalidCalendarDateError,
    );
  });
});
