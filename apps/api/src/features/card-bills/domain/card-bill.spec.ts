import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { BillingCycle } from './billing-cycle';
import { CardBill, ClosedBillFacts } from './card-bill';

const date = (value: string) => CalendarDate.parse(value);
const NUBANK_CYCLE = BillingCycle.fromDates(date('2026-12-27'), date('2027-01-03'));

function openJanuaryBill(cycle: BillingCycle | null = NUBANK_CYCLE): CardBill {
  return CardBill.open({
    id: 'bill-1',
    accountId: 'account-1',
    month: YearMonth.parse('2027-01'),
    cycle,
  });
}

const CLOSED_JANUARY: ClosedBillFacts = {
  pluggyBillId: 'pluggy-bill-jan',
  dueDate: date('2027-01-04'),
  closingDate: date('2026-12-28'),
  total: Money.fromCents(128460),
  paid: Money.zero(),
};

describe('CardBill', () => {
  it('opens with the closing and due dates of its cycle', () => {
    const bill = openJanuaryBill();

    expect(bill.closingDate?.value).toBe('2026-12-27');
    expect(bill.dueDate?.value).toBe('2027-01-03');
    expect(bill.isConfirmed).toBe(false);
    expect(bill.total).toBeNull();
  });

  it('opens without dates when the card has no known cycle', () => {
    const bill = openJanuaryBill(null);

    expect(bill.closingDate).toBeNull();
    expect(bill.dueDate).toBeNull();
  });

  it('is open until its closing date', () => {
    const bill = openJanuaryBill();

    expect(bill.statusOn(date('2026-12-26'))).toBe('open');
    expect(bill.statusOn(date('2026-12-27'))).toBe('closed');
  });

  it('stays open while it has no closing date', () => {
    expect(openJanuaryBill(null).statusOn(date('2027-02-01'))).toBe('open');
  });

  it('takes the dates and total of the bill the bank closed', () => {
    const bill = openJanuaryBill();

    bill.confirm(CLOSED_JANUARY);

    expect(bill.isConfirmed).toBe(true);
    expect(bill.pluggyBillId).toBe('pluggy-bill-jan');
    expect(bill.closingDate?.value).toBe('2026-12-28');
    expect(bill.dueDate?.value).toBe('2027-01-04');
    expect(bill.total?.cents).toBe(128460);
  });

  it('keeps its closing date when the bank does not send one', () => {
    const bill = openJanuaryBill();

    bill.confirm({ ...CLOSED_JANUARY, closingDate: null });

    expect(bill.closingDate?.value).toBe('2026-12-27');
  });

  it('is closed once confirmed, even before its expected closing date', () => {
    const bill = openJanuaryBill();
    bill.confirm(CLOSED_JANUARY);

    expect(bill.statusOn(date('2026-12-20'))).toBe('closed');
  });

  it('is paid when the payments cover its total', () => {
    const bill = openJanuaryBill();

    bill.confirm({ ...CLOSED_JANUARY, paid: Money.fromCents(128460) });

    expect(bill.statusOn(date('2027-01-05'))).toBe('paid');
  });

  it('is still closed when only part of it was paid', () => {
    const bill = openJanuaryBill();

    bill.confirm({ ...CLOSED_JANUARY, paid: Money.fromCents(100000) });

    expect(bill.statusOn(date('2027-01-05'))).toBe('closed');
  });

  it('follows a new cycle while the bank has not closed it', () => {
    const bill = openJanuaryBill();

    bill.followCycle(BillingCycle.fromDates(date('2026-12-26'), date('2027-01-02')));

    expect(bill.closingDate?.value).toBe('2026-12-26');
    expect(bill.dueDate?.value).toBe('2027-01-02');
  });

  it('keeps the dates of the bank once confirmed', () => {
    const bill = openJanuaryBill();
    bill.confirm(CLOSED_JANUARY);

    bill.followCycle(BillingCycle.fromDates(date('2026-12-26'), date('2027-01-02')));

    expect(bill.dueDate?.value).toBe('2027-01-04');
  });
});
