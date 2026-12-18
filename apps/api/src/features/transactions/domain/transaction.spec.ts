import { Money } from '../../../shared/domain/money';
import { CalendarDate } from './calendar-date';
import { Installment } from './installment';
import { Transaction, TransactionFacts } from './transaction';

const FACTS: TransactionFacts = {
  accountId: 'account-1',
  description: 'IFD*IFOOD',
  merchantName: 'iFood',
  amount: Money.fromCents(6490),
  occurredOn: CalendarDate.parse('2026-12-17'),
  installment: null,
  pluggyStatus: 'pending',
};

function createIfood(): Transaction {
  return Transaction.create({ id: 'tx-1', pluggyTransactionId: 'pluggy-tx-1', facts: FACTS });
}

describe('Transaction', () => {
  it('starts unclassified and without a category', () => {
    const transaction = createIfood();

    expect(transaction.classificationStatus).toBe('unclassified');
    expect(transaction.categoryId).toBeNull();
  });

  it('shows the merchant name when Pluggy has one', () => {
    expect(createIfood().displayName).toBe('iFood');
  });

  it('shows the description when there is no merchant name', () => {
    const transaction = Transaction.create({
      id: 'tx-2',
      pluggyTransactionId: 'pluggy-tx-2',
      facts: { ...FACTS, merchantName: null },
    });

    expect(transaction.displayName).toBe('IFD*IFOOD');
  });

  it('recognizes the same facts', () => {
    const transaction = createIfood();

    expect(transaction.hasFacts({ ...FACTS, amount: Money.fromCents(6490) })).toBe(true);
    expect(transaction.hasFacts({ ...FACTS, occurredOn: CalendarDate.parse('2026-12-17') })).toBe(
      true,
    );
  });

  it.each<[string, Partial<TransactionFacts>]>([
    ['amount', { amount: Money.fromCents(7000) }],
    ['date', { occurredOn: CalendarDate.parse('2026-12-16') }],
    ['description', { description: 'IFOOD' }],
    ['merchant', { merchantName: null }],
    ['status', { pluggyStatus: 'posted' }],
    ['installment', { installment: Installment.create(1, 2) }],
    ['account', { accountId: 'account-2' }],
  ])('notices a different %s', (_field, change) => {
    expect(createIfood().hasFacts({ ...FACTS, ...change })).toBe(false);
  });

  it('keeps the classification when the facts are updated', () => {
    const transaction = Transaction.restore({
      id: 'tx-1',
      pluggyTransactionId: 'pluggy-tx-1',
      facts: FACTS,
      categoryId: 'category-restaurants',
      classificationStatus: 'manual',
    });

    transaction.updateFacts({ ...FACTS, pluggyStatus: 'posted' });

    expect(transaction.facts.pluggyStatus).toBe('posted');
    expect(transaction.categoryId).toBe('category-restaurants');
    expect(transaction.classificationStatus).toBe('manual');
  });
});
