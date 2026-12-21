import { PAYMENT_CANDIDATE_LIMIT, PaymentCandidateFilter } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { PaymentFilter } from './payment-filter';
import { PaymentPurchase } from './payment-purchase';
import { PaymentSearch, selectPaymentCandidates } from './select-payment-candidates';

const ANYTHING: PaymentCandidateFilter = {
  from: '2026-01-01',
  to: '2027-12-31',
  minCents: null,
  maxCents: null,
};
const RENT: PaymentSearch = {
  filter: PaymentFilter.of(ANYTHING),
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

  it('leaves out the purchases the filter does not accept', () => {
    const purchases = [
      aPurchase('december', 180000),
      aPurchase('october', 180000, '2026-10-31'),
      aPurchase('too-cheap', 9999),
    ];
    const filter = PaymentFilter.of({ ...ANYTHING, from: '2026-11-01', minCents: 10000 });

    expect(idsOf(selectPaymentCandidates({ ...RENT, filter }, purchases))).toEqual(['december']);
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
