import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { MonthlyEntry } from './monthly-entry';
import { InvalidRecurringAmountError } from './recurring-errors';

function buildEntry(): MonthlyEntry {
  return MonthlyEntry.create({
    id: 'entry',
    recurringExpenseId: 'energy',
    month: YearMonth.parse('2026-12'),
    expected: Money.fromCents(23000),
  });
}

describe('MonthlyEntry', () => {
  it('starts open, without an actual amount', () => {
    const entry = buildEntry();

    expect(entry.status).toBe('open');
    expect(entry.actual).toBeNull();
  });

  it('becomes settled with the actual amount', () => {
    const entry = buildEntry();

    entry.settle(Money.fromCents(25130));

    expect(entry.status).toBe('settled');
    expect(entry.actual?.cents).toBe(25130);
    expect(entry.expected.cents).toBe(23000);
  });

  it('can be settled again with another amount', () => {
    const entry = buildEntry();
    entry.settle(Money.fromCents(25130));

    entry.settle(Money.fromCents(24000));

    expect(entry.actual?.cents).toBe(24000);
  });

  it('is settled with the expected amount when paid as expected', () => {
    const entry = buildEntry();

    entry.settleAsExpected();

    expect(entry.actual?.cents).toBe(23000);
  });

  it('goes back to open when reopened', () => {
    const entry = buildEntry();
    entry.settle(Money.fromCents(25130));

    entry.reopen();

    expect(entry.status).toBe('open');
    expect(entry.actual).toBeNull();
  });

  it('rejects a negative actual amount', () => {
    expect(() => buildEntry().settle(Money.fromCents(-1))).toThrow(InvalidRecurringAmountError);
  });

  it('counts the actual amount when settled and the expected one when open', () => {
    const entry = buildEntry();
    expect(entry.amountToCount.cents).toBe(23000);

    entry.settle(Money.fromCents(10230));

    expect(entry.amountToCount.cents).toBe(10230);
  });

  it('has no payment until a purchase is linked', () => {
    expect(buildEntry().paidByTransactionId).toBeNull();
  });

  it('remembers the purchase that paid it', () => {
    const entry = buildEntry();

    entry.linkPayment('purchase');

    expect(entry.paidByTransactionId).toBe('purchase');
  });

  it('forgets the purchase when the payment is unlinked, staying settled', () => {
    const entry = buildEntry();
    entry.settle(Money.fromCents(25130));
    entry.linkPayment('purchase');

    entry.unlinkPayment();

    expect(entry.paidByTransactionId).toBeNull();
    expect(entry.status).toBe('settled');
  });

  it('forgets the purchase when reopened', () => {
    const entry = buildEntry();
    entry.settle(Money.fromCents(25130));
    entry.linkPayment('purchase');

    entry.reopen();

    expect(entry.paidByTransactionId).toBeNull();
  });

  it('may be linked automatically until the user takes the purchase off it', () => {
    const entry = buildEntry();
    entry.linkPayment('purchase');
    expect(entry.autoLinkBlocked).toBe(false);

    entry.unlinkPayment();

    expect(entry.autoLinkBlocked).toBe(true);
  });

  it('is not linked automatically again after a linked payment is undone', () => {
    const entry = buildEntry();
    entry.linkPayment('purchase');

    entry.reopen();

    expect(entry.autoLinkBlocked).toBe(true);
  });

  it('may still be linked automatically when a payment without a purchase is undone', () => {
    const entry = buildEntry();
    entry.settleAsExpected();

    entry.reopen();

    expect(entry.autoLinkBlocked).toBe(false);
  });
});
