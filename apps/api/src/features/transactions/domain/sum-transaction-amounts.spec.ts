import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { sumTransactionAmounts } from './sum-transaction-amounts';
import { Transaction } from './transaction';

function transactionOf(id: string, cents: number): Transaction {
  return Transaction.create({
    id,
    pluggyTransactionId: `pluggy-${id}`,
    facts: {
      accountId: 'account-1',
      description: 'Compra',
      merchantName: null,
      amount: Money.fromCents(cents),
      occurredOn: CalendarDate.parse('2026-12-17'),
      installment: null,
      pluggyStatus: 'posted',
      details: null,
    },
  });
}

describe('sumTransactionAmounts', () => {
  it('is zero without transactions', () => {
    expect(sumTransactionAmounts([]).cents).toBe(0);
  });

  it('subtracts refunds from purchases', () => {
    const total = sumTransactionAmounts([
      transactionOf('a', 10000),
      transactionOf('b', 2250),
      transactionOf('c', -5000),
    ]);

    expect(total.cents).toBe(7250);
  });

  it('leaves out the ignored transactions', () => {
    const ignored = transactionOf('tx-2', 875889);
    ignored.ignore();

    expect(sumTransactionAmounts([transactionOf('tx-1', 6490), ignored]).cents).toBe(6490);
  });
});
