import { Money } from '../../../shared/domain/money';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Installment } from './installment';
import { TransactionFacts } from './transaction';
import { TransactionFingerprint } from './transaction-fingerprint';

const FACTS: TransactionFacts = {
  accountId: 'account-1',
  description: 'MAGAZINELUIZA',
  merchantName: 'Magazine Luiza',
  amount: Money.fromCents(3990),
  occurredOn: CalendarDate.parse('2026-12-16'),
  installment: Installment.create(3, 10),
  pluggyStatus: 'pending',
  details: null,
};

describe('TransactionFingerprint', () => {
  it('is the same when only the Pluggy status or the merchant changed', () => {
    const original = TransactionFingerprint.of(FACTS);
    const reappeared = TransactionFingerprint.of({
      ...FACTS,
      pluggyStatus: 'posted',
      merchantName: null,
      installment: Installment.create(3, 12),
    });

    expect(original.equals(reappeared)).toBe(true);
  });

  it.each<[string, Partial<TransactionFacts>]>([
    ['account', { accountId: 'account-2' }],
    ['date', { occurredOn: CalendarDate.parse('2026-12-17') }],
    ['amount', { amount: Money.fromCents(4000) }],
    ['description', { description: 'MAGALU' }],
    ['installment number', { installment: Installment.create(4, 10) }],
    ['missing installment', { installment: null }],
  ])('differs by %s', (_field, change) => {
    const original = TransactionFingerprint.of(FACTS);

    expect(original.equals(TransactionFingerprint.of({ ...FACTS, ...change }))).toBe(false);
  });
});
