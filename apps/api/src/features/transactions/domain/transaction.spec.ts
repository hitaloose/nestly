import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { aBankDetails } from '../testing/bank-details';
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
  details: null,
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
    ['detail from the bank', { details: aBankDetails() }],
  ])('notices a different %s', (_field, change) => {
    expect(createIfood().hasFacts({ ...FACTS, ...change })).toBe(false);
  });

  it('recognizes the same details whatever the order of their fields', () => {
    const { receiver, merchant, ...others } = aBankDetails();
    const transaction = createIfood();
    transaction.updateFacts({ ...FACTS, details: aBankDetails() });

    expect(transaction.hasFacts({ ...FACTS, details: { merchant, ...others, receiver } })).toBe(
      true,
    );
    expect(
      transaction.hasFacts({ ...FACTS, details: aBankDetails({ cardLastDigits: '9999' }) }),
    ).toBe(false);
  });

  it('keeps the classification when the facts are updated', () => {
    const transaction = Transaction.restore({
      id: 'tx-1',
      pluggyTransactionId: 'pluggy-tx-1',
      facts: FACTS,
      categoryId: 'category-restaurants',
      classificationStatus: 'manual',
      suggestedCategoryIds: [],
      spending: 'counted',
    });

    transaction.updateFacts({ ...FACTS, pluggyStatus: 'posted' });

    expect(transaction.facts.pluggyStatus).toBe('posted');
    expect(transaction.categoryId).toBe('category-restaurants');
    expect(transaction.classificationStatus).toBe('manual');
  });

  it('takes a new Pluggy id keeping its own id and classification', () => {
    const transaction = createIfood();
    transaction.categorizeManually('category-restaurants');

    transaction.rekey('pluggy-tx-reappeared');

    expect(transaction.pluggyTransactionId).toBe('pluggy-tx-reappeared');
    expect(transaction.id).toBe('tx-1');
    expect(transaction.categoryId).toBe('category-restaurants');
    expect(transaction.classificationStatus).toBe('manual');
  });

  it('derives the merchant key from the display name', () => {
    expect(createIfood().merchantKey).toBe('ifood');
  });

  it('starts without suggested categories', () => {
    expect(createIfood().suggestedCategoryIds).toEqual([]);
  });

  it('is classified automatically with a category and no suggestions', () => {
    const transaction = createIfood();
    transaction.flagForReview('category-market', ['category-market', 'category-leisure']);

    transaction.classifyAutomatically('category-restaurants');

    expect(transaction.categoryId).toBe('category-restaurants');
    expect(transaction.classificationStatus).toBe('auto');
    expect(transaction.suggestedCategoryIds).toEqual([]);
  });

  it('is flagged for review keeping the best guess and the suggestions', () => {
    const transaction = createIfood();

    transaction.flagForReview('category-restaurants', ['category-restaurants', 'category-market']);

    expect(transaction.categoryId).toBe('category-restaurants');
    expect(transaction.classificationStatus).toBe('needs_review');
    expect(transaction.suggestedCategoryIds).toEqual(['category-restaurants', 'category-market']);
  });

  it('is categorized manually without suggestions', () => {
    const transaction = createIfood();
    transaction.flagForReview('category-market', ['category-market']);

    transaction.categorizeManually('category-restaurants');

    expect(transaction.categoryId).toBe('category-restaurants');
    expect(transaction.classificationStatus).toBe('manual');
    expect(transaction.suggestedCategoryIds).toEqual([]);
  });

  it('can be reclassified unless the user categorized it', () => {
    const unclassified = createIfood();
    const reviewed = createIfood();
    reviewed.flagForReview('category-market', ['category-market']);
    const automatic = createIfood();
    automatic.classifyAutomatically('category-market');
    const manual = createIfood();
    manual.categorizeManually('category-market');

    expect(unclassified.isReclassifiable()).toBe(true);
    expect(reviewed.isReclassifiable()).toBe(true);
    expect(automatic.isReclassifiable()).toBe(true);
    expect(manual.isReclassifiable()).toBe(false);
  });

  describe('spending', () => {
    it('counts toward spending at first', () => {
      expect(createIfood().ignored).toBe(false);
    });

    it('stops counting when the user ignores it', () => {
      const transaction = createIfood();

      transaction.ignore();

      expect(transaction.ignored).toBe(true);
    });

    it('counts again when the user asks to', () => {
      const transaction = createIfood();
      transaction.ignore();

      transaction.countAgain();

      expect(transaction.ignored).toBe(false);
    });

    it('is ignored as a card bill payment while the user has not chosen', () => {
      const transaction = createIfood();

      transaction.ignoreAsBillPayment();

      expect(transaction.ignored).toBe(true);
    });

    it('stays counted as a bill payment once the user chose to count it', () => {
      const transaction = createIfood();
      transaction.ignoreAsBillPayment();
      transaction.countAgain();

      transaction.ignoreAsBillPayment();

      expect(transaction.ignored).toBe(false);
    });
  });
});
