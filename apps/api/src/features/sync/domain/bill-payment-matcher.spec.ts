import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillPaymentMatcher } from './bill-payment-matcher';

const day = (value: string) => CalendarDate.parse(value);

describe('BillPaymentMatcher', () => {
  const nubankBillPayment = { amountCents: 875889, paidOn: day('2026-12-02') };

  it('recognizes the debit that paid a card bill', () => {
    const matcher = new BillPaymentMatcher([nubankBillPayment]);

    expect(matcher.claim({ amountCents: 875889, occurredOn: day('2026-12-02') })).toBe(true);
  });

  it('recognizes it a couple of days apart from the payment date', () => {
    const matcher = new BillPaymentMatcher([nubankBillPayment]);

    expect(matcher.claim({ amountCents: 875889, occurredOn: day('2026-12-04') })).toBe(true);
  });

  it.each([
    ['another amount', { amountCents: 875888, occurredOn: day('2026-12-02') }],
    ['three days apart', { amountCents: 875889, occurredOn: day('2026-12-05') }],
  ])('leaves out a debit of %s', (_difference, debit) => {
    const matcher = new BillPaymentMatcher([nubankBillPayment]);

    expect(matcher.claim(debit)).toBe(false);
  });

  it('lets each payment explain a single debit', () => {
    const matcher = new BillPaymentMatcher([nubankBillPayment]);
    const debit = { amountCents: 875889, occurredOn: day('2026-12-02') };

    expect(matcher.claim(debit)).toBe(true);
    expect(matcher.claim(debit)).toBe(false);
  });
});
