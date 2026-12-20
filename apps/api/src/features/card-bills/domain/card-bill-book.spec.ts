import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { BillingCycle } from './billing-cycle';
import { CardBill } from './card-bill';
import { CardBillBook } from './card-bill-book';

const month = (value: string) => YearMonth.parse(value);
const date = (value: string) => CalendarDate.parse(value);
const NUBANK_CYCLE = BillingCycle.fromDates(date('2026-12-27'), date('2027-01-03'));

function sequentialIds(): () => string {
  let next = 0;
  return () => `bill-${++next}`;
}

function bookWith(bills: CardBill[] = [], cycle: BillingCycle | null = NUBANK_CYCLE) {
  return new CardBillBook({ accountId: 'account-1', cycle, bills, newBillId: sequentialIds() });
}

describe('CardBillBook', () => {
  it('opens the bill of a month it does not have yet, once', () => {
    const book = bookWith();

    const first = book.billFor(month('2027-01'));
    const again = book.billFor(month('2027-01'));

    expect(again).toBe(first);
    expect(first.id).toBe('bill-1');
    expect(first.dueDate?.value).toBe('2027-01-03');
    expect(book.bills).toHaveLength(1);
  });

  it('confirms the bill the bank closed in the month it is due', () => {
    const book = bookWith();

    book.confirm({
      pluggyBillId: 'pluggy-bill-dec',
      dueDate: date('2026-12-03'),
      closingDate: null,
      total: Money.fromCents(128460),
      paid: Money.zero(),
    });

    const december = book.billFor(month('2026-12'));
    expect(december.isConfirmed).toBe(true);
    expect(book.monthsByPluggyBillId.get('pluggy-bill-dec')?.toString()).toBe('2026-12');
  });

  it('confirms the bill it had already opened for that month', () => {
    const opened = CardBill.open({
      id: 'stored-bill',
      accountId: 'account-1',
      month: month('2027-01'),
      cycle: NUBANK_CYCLE,
    });
    const book = bookWith([opened]);

    book.confirm({
      pluggyBillId: 'pluggy-bill-jan',
      dueDate: date('2027-01-03'),
      closingDate: null,
      total: Money.fromCents(1000),
      paid: Money.zero(),
    });

    expect(book.bills.map((bill) => bill.id)).toEqual(['stored-bill']);
    expect(opened.isConfirmed).toBe(true);
  });

  it('moves the open bills to a new cycle', () => {
    const opened = CardBill.open({
      id: 'stored-bill',
      accountId: 'account-1',
      month: month('2027-01'),
      cycle: BillingCycle.fromDates(date('2026-12-20'), date('2026-12-28')),
    });

    bookWith([opened]).followCycle();

    expect(opened.dueDate?.value).toBe('2027-01-03');
  });
});
