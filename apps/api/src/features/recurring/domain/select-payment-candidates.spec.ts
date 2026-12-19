import { PAYMENT_CANDIDATE_LIMIT, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { PaymentPurchase } from './payment-purchase';
import { PaymentTarget, selectPaymentCandidates } from './select-payment-candidates';

const RENT: PaymentTarget = {
  month: YearMonth.parse('2026-12'),
  expected: Money.fromCents(180000),
  dueDate: '2026-12-05',
};

function aPurchase(id: string, cents: number, occurredOn = '2026-12-05'): PaymentPurchase {
  return { id, amount: Money.fromCents(cents), occurredOn };
}

function idsOf(purchases: readonly PaymentPurchase[]): string[] {
  return purchases.map((purchase) => purchase.id);
}

describe('selectPaymentCandidates', () => {
  it('lists the purchases closest to the expected amount first', () => {
    const purchases = [
      aPurchase('market', 35000),
      aPurchase('rent-pix', 180000),
      aPurchase('furniture', 210000),
    ];

    expect(idsOf(selectPaymentCandidates(RENT, purchases))).toEqual([
      'rent-pix',
      'furniture',
      'market',
    ]);
  });

  it('breaks a tie on amount with the purchase closest to the due date', () => {
    const purchases = [
      aPurchase('far', 180000, '2026-12-28'),
      aPurchase('early', 180000, '2026-11-30'),
      aPurchase('due-day', 180000, '2026-12-05'),
    ];

    expect(idsOf(selectPaymentCandidates(RENT, purchases))).toEqual(['due-day', 'early', 'far']);
  });

  it('keeps purchases from the month before and after the bill, and leaves the others out', () => {
    const purchases = [
      aPurchase('november', 180000, '2026-11-01'),
      aPurchase('january', 180000, '2027-01-31'),
      aPurchase('october', 180000, '2026-10-31'),
      aPurchase('february', 180000, '2027-02-01'),
    ];

    expect(idsOf(selectPaymentCandidates(RENT, purchases)).sort()).toEqual(['january', 'november']);
  });

  it('leaves out refunds and zero amounts', () => {
    const purchases = [aPurchase('refund', -180000), aPurchase('zero', 0)];

    expect(selectPaymentCandidates(RENT, purchases)).toEqual([]);
  });

  it(`lists at most ${PAYMENT_CANDIDATE_LIMIT} purchases`, () => {
    const purchases = Array.from({ length: PAYMENT_CANDIDATE_LIMIT + 5 }, (_, index) =>
      aPurchase(`purchase-${index}`, 100000 + index),
    );

    expect(selectPaymentCandidates(RENT, purchases)).toHaveLength(PAYMENT_CANDIDATE_LIMIT);
  });
});
