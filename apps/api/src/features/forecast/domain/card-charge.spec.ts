import { Money } from '../../../shared/domain/money';
import { cardChargeOf } from './card-charge';
import { forecastBill } from '../testing/forecast-builders';

const NETFLIX = {
  transactionId: 'purchase-netflix',
  amount: Money.fromCents(5590),
  ignored: false,
};
const IFOOD = { transactionId: 'purchase-ifood', amount: Money.fromCents(6490), ignored: false };

describe('cardChargeOf', () => {
  it('charges the whole bill when no purchase paid a monthly entry', () => {
    const bill = forecastBill({ total: Money.fromCents(12080), purchases: [NETFLIX, IFOOD] });

    expect(cardChargeOf(bill, new Set()).cents).toBe(12080);
  });

  it('leaves out of the bill a purchase that paid a monthly entry', () => {
    const bill = forecastBill({ total: Money.fromCents(12080), purchases: [NETFLIX, IFOOD] });

    expect(cardChargeOf(bill, new Set(['purchase-netflix'])).cents).toBe(6490);
  });

  it('leaves out of the bill a purchase the user ignored', () => {
    const bill = forecastBill({
      total: Money.fromCents(12080),
      purchases: [{ ...NETFLIX, ignored: true }, IFOOD],
    });

    expect(cardChargeOf(bill, new Set()).cents).toBe(6490);
  });

  it('ignores paid purchases that are not in the bill', () => {
    const bill = forecastBill({ total: Money.fromCents(6490), purchases: [IFOOD] });

    expect(cardChargeOf(bill, new Set(['purchase-netflix'])).cents).toBe(6490);
  });
});
