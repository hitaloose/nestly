import { Money } from '../../../shared/domain/money';
import {
  aCardSubscription,
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
} from '../testing/recurring-builders';
import { payEntryWithPurchase } from './pay-entry-with-purchase';
import { PaymentPurchase } from './payment-purchase';
import { PaymentPurchaseNotEligibleError } from './recurring-errors';

function aPurchase(overrides: Partial<PaymentPurchase> = {}): PaymentPurchase {
  return {
    id: 'rent-pix',
    amount: Money.fromCents(181000),
    occurredOn: '2026-12-05',
    ...overrides,
  };
}

describe('payEntryWithPurchase', () => {
  it('keeps the expected amount of a fixed bill paid by a purchase', () => {
    const entry = aMonthlyEntry({ expectedCents: 180000 });

    payEntryWithPurchase(entry, aRecurringExpense(), aPurchase());

    expect(entry.actual?.cents).toBe(180000);
    expect(entry.paidByTransactionId).toBe('rent-pix');
  });

  it('takes the amount charged to a card, even for a fixed bill', () => {
    const entry = aMonthlyEntry({ expectedCents: 4490 });

    payEntryWithPurchase(entry, aCardSubscription(), aPurchase({ amount: Money.fromCents(4990) }));

    expect(entry.actual?.cents).toBe(4990);
    expect(entry.expected.cents).toBe(4490);
  });

  it('settles an estimated bill with the amount of the purchase that paid it', () => {
    const entry = aMonthlyEntry({ expectedCents: 23000 });

    payEntryWithPurchase(
      entry,
      anEstimatedExpense(),
      aPurchase({ amount: Money.fromCents(25130) }),
    );

    expect(entry.actual?.cents).toBe(25130);
    expect(entry.paidByTransactionId).toBe('rent-pix');
  });

  it('replaces the purchase of a bill that was already paid', () => {
    const entry = aMonthlyEntry({ actualCents: 25130, paidByTransactionId: 'old-pix' });

    payEntryWithPurchase(
      entry,
      anEstimatedExpense(),
      aPurchase({ amount: Money.fromCents(24000) }),
    );

    expect(entry.actual?.cents).toBe(24000);
    expect(entry.paidByTransactionId).toBe('rent-pix');
  });

  it.each(['2026-11-28', '2027-01-02'])(
    'accepts a purchase on %s, a month next to the bill',
    (day) => {
      const entry = aMonthlyEntry({ month: '2026-12' });

      payEntryWithPurchase(entry, aRecurringExpense(), aPurchase({ occurredOn: day }));

      expect(entry.paidByTransactionId).toBe('rent-pix');
    },
  );

  it.each(['2026-10-31', '2027-02-01'])(
    'refuses a purchase on %s, too far from the bill',
    (day) => {
      const entry = aMonthlyEntry({ month: '2026-12' });

      expect(() =>
        payEntryWithPurchase(entry, aRecurringExpense(), aPurchase({ occurredOn: day })),
      ).toThrow(PaymentPurchaseNotEligibleError);
      expect(entry.status).toBe('open');
    },
  );

  it.each([0, -5000])('refuses a purchase of %i cents, which is not money spent', (cents) => {
    const entry = aMonthlyEntry();

    expect(() =>
      payEntryWithPurchase(
        entry,
        aRecurringExpense(),
        aPurchase({ amount: Money.fromCents(cents) }),
      ),
    ).toThrow(PaymentPurchaseNotEligibleError);
  });
});
