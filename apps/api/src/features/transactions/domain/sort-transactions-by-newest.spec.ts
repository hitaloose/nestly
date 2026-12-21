import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { sortTransactionsByNewest } from './sort-transactions-by-newest';
import { Transaction } from './transaction';

function transactionOn(id: string, occurredOn: string): Transaction {
  return Transaction.create({
    id,
    pluggyTransactionId: `pluggy-${id}`,
    facts: {
      accountId: 'account-1',
      description: 'Compra',
      merchantName: null,
      amount: Money.fromCents(100),
      occurredOn: CalendarDate.parse(occurredOn),
      installment: null,
      pluggyStatus: 'posted',
      details: null,
    },
  });
}

describe('sortTransactionsByNewest', () => {
  it('puts the most recent day first without changing the input', () => {
    const input = [
      transactionOn('a', '2026-12-01'),
      transactionOn('b', '2026-12-17'),
      transactionOn('c', '2026-12-09'),
    ];

    const sorted = sortTransactionsByNewest(input);

    expect(sorted.map((transaction) => transaction.id)).toEqual(['b', 'c', 'a']);
    expect(input.map((transaction) => transaction.id)).toEqual(['a', 'b', 'c']);
  });
});
