import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillingCycle } from './billing-cycle';
import { billMonthOfPurchase, CardBillingContext, PurchaseBilling } from './bill-month-of-purchase';

const month = (value: string) => YearMonth.parse(value);
const date = (value: string) => CalendarDate.parse(value);

const CONTEXT: CardBillingContext = {
  monthsByPluggyBillId: new Map([['pluggy-bill-dec', month('2026-12')]]),
  cycle: BillingCycle.fromDates(date('2026-12-27'), date('2027-01-03')),
};

const PURCHASE: PurchaseBilling = {
  billId: null,
  billForecastMonth: null,
  occurredOn: date('2026-12-17'),
};

describe('billMonthOfPurchase', () => {
  it('uses the bill the bank posted the purchase to', () => {
    const posted = { ...PURCHASE, billId: 'pluggy-bill-dec', billForecastMonth: month('2027-01') };

    expect(billMonthOfPurchase(posted, CONTEXT)?.toString()).toBe('2026-12');
  });

  it('uses the forecast month when the bill is not among the known ones', () => {
    const posted = {
      ...PURCHASE,
      billId: 'pluggy-bill-unknown',
      billForecastMonth: month('2027-02'),
    };

    expect(billMonthOfPurchase(posted, CONTEXT)?.toString()).toBe('2027-02');
  });

  it('uses the forecast month of a pending purchase', () => {
    const pending = { ...PURCHASE, billForecastMonth: month('2027-02') };

    expect(billMonthOfPurchase(pending, CONTEXT)?.toString()).toBe('2027-02');
  });

  it('falls back to the purchase date and the card cycle', () => {
    expect(billMonthOfPurchase(PURCHASE, CONTEXT)?.toString()).toBe('2027-01');
  });

  it('cannot tell the bill without bill, forecast or cycle', () => {
    expect(billMonthOfPurchase(PURCHASE, { ...CONTEXT, cycle: null })).toBeNull();
  });
});
