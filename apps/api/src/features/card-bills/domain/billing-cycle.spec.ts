import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillingCycle } from './billing-cycle';
import { InvalidBillingCycleError } from './card-bill-errors';

function cycle(closeDate: string, dueDate: string): BillingCycle {
  return BillingCycle.fromDates(CalendarDate.parse(closeDate), CalendarDate.parse(dueDate));
}

const month = (value: string) => YearMonth.parse(value);
const date = (value: string) => CalendarDate.parse(value);

describe('BillingCycle', () => {
  describe('when the bill is due in the month after it closes', () => {
    const nubank = cycle('2026-12-27', '2027-01-03');

    it('tells the closing and due dates of a bill month', () => {
      expect(nubank.closingDateOf(month('2027-01')).value).toBe('2026-12-27');
      expect(nubank.dueDateOf(month('2027-01')).value).toBe('2027-01-03');
    });

    it.each([
      ['2026-12-17', '2027-01'],
      ['2026-12-26', '2027-01'],
      ['2026-12-27', '2027-02'],
      ['2026-12-31', '2027-02'],
      ['2027-01-02', '2027-02'],
    ])('puts a purchase on %s in the bill of %s', (purchasedOn, expected) => {
      expect(nubank.billMonthOf(date(purchasedOn)).toString()).toBe(expected);
    });
  });

  describe('when the bill is due in the month it closes', () => {
    const mercadoPago = cycle('2026-12-03', '2026-12-10');

    it('tells the closing and due dates of a bill month', () => {
      expect(mercadoPago.closingDateOf(month('2027-01')).value).toBe('2027-01-03');
      expect(mercadoPago.dueDateOf(month('2027-01')).value).toBe('2027-01-10');
    });

    it.each([
      ['2026-12-02', '2026-12'],
      ['2026-12-03', '2027-01'],
      ['2026-12-20', '2027-01'],
    ])('puts a purchase on %s in the bill of %s', (purchasedOn, expected) => {
      expect(mercadoPago.billMonthOf(date(purchasedOn)).toString()).toBe(expected);
    });
  });

  describe('when the card closes on the 31st', () => {
    const endOfMonth = cycle('2027-01-31', '2027-02-07');

    it('closes on the last day of a shorter month', () => {
      expect(endOfMonth.closingDateOf(month('2027-03')).value).toBe('2027-02-28');
    });

    it('puts the purchases of that last day in the next bill', () => {
      expect(endOfMonth.billMonthOf(date('2027-02-27')).toString()).toBe('2027-03');
      expect(endOfMonth.billMonthOf(date('2027-02-28')).toString()).toBe('2027-04');
    });
  });

  it('keeps its days and the months between closing and due date', () => {
    expect(cycle('2026-12-27', '2027-01-03').toProps()).toEqual({
      closingDay: 27,
      dueDay: 3,
      monthsFromClosingToDue: 1,
    });
  });

  it('rejects a due date before the closing date', () => {
    expect(() => cycle('2026-12-27', '2026-12-20')).toThrow(InvalidBillingCycleError);
  });

  it('rejects a due date more than a month after closing', () => {
    expect(() => cycle('2026-12-27', '2027-02-03')).toThrow(InvalidBillingCycleError);
  });
});
