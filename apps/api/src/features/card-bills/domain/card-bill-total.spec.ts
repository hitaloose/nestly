import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { CardBill } from './card-bill';
import { cardBillTotal } from './card-bill-total';

function openBill(): CardBill {
  return CardBill.open({
    id: 'bill-1',
    accountId: 'account-1',
    month: YearMonth.parse('2027-01'),
    cycle: null,
  });
}

const PURCHASES = [Money.fromCents(6490), Money.fromCents(-1000)];
const PROJECTED = [Money.fromCents(3990)];

describe('cardBillTotal', () => {
  it('adds the purchases, refunds and projected installments of an open bill', () => {
    expect(cardBillTotal(openBill(), PURCHASES, PROJECTED).cents).toBe(9480);
  });

  it('uses the total the bank charged once it closed the bill', () => {
    const bill = openBill();
    bill.confirm({
      pluggyBillId: 'pluggy-bill',
      dueDate: CalendarDate.parse('2027-01-03'),
      closingDate: null,
      total: Money.fromCents(128460),
      paid: Money.zero(),
    });

    expect(cardBillTotal(bill, PURCHASES, PROJECTED).cents).toBe(128460);
  });

  it('projects a bill made only of installments', () => {
    expect(cardBillTotal(null, [], PROJECTED).cents).toBe(3990);
  });
});
