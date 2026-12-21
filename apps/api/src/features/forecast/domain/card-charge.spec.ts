import { Money } from '../../../shared/domain/money';
import { cardDeductionsOf } from './card-charge';

const NETFLIX = {
  transactionId: 'purchase-netflix',
  amount: Money.fromCents(5590),
  ignored: false,
};
const IFOOD = { transactionId: 'purchase-ifood', amount: Money.fromCents(6490), ignored: false };

describe('cardDeductionsOf', () => {
  it('deducts nothing when no purchase paid a monthly entry', () => {
    const { paidByRecurring, ignored } = cardDeductionsOf([NETFLIX, IFOOD], new Set());

    expect(paidByRecurring).toEqual({ total: Money.zero(), count: 0 });
    expect(ignored).toEqual({ total: Money.zero(), count: 0 });
  });

  it('deducts the purchases that paid a monthly entry', () => {
    const { paidByRecurring } = cardDeductionsOf([NETFLIX, IFOOD], new Set(['purchase-netflix']));

    expect(paidByRecurring).toEqual({ total: Money.fromCents(5590), count: 1 });
  });

  it('deducts the purchases the user ignored', () => {
    const purchases = [{ ...NETFLIX, ignored: true }, IFOOD];

    expect(cardDeductionsOf(purchases, new Set()).ignored).toEqual({
      total: Money.fromCents(5590),
      count: 1,
    });
  });

  it('deducts only once an ignored purchase that paid a monthly entry', () => {
    const purchases = [{ ...NETFLIX, ignored: true }];
    const { paidByRecurring, ignored } = cardDeductionsOf(purchases, new Set(['purchase-netflix']));

    expect(paidByRecurring.count).toBe(0);
    expect(ignored.count).toBe(1);
  });

  it('leaves out paid purchases that are not in the bill', () => {
    const { paidByRecurring } = cardDeductionsOf([IFOOD], new Set(['purchase-netflix']));

    expect(paidByRecurring.count).toBe(0);
  });
});
