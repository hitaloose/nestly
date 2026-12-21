import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { CreatedPurchase } from './daily-report';
import { newPurchasesOf, REPORT_PURCHASE_LIMIT } from './new-purchases';

const SYNCED_AT = new Date('2026-12-21T10:02:00.000Z');

function aCreatedPurchase(overrides: Partial<CreatedPurchase> = {}): CreatedPurchase {
  return {
    accountId: 'nubank-card',
    institution: 'Nubank',
    name: 'iFood',
    amount: Money.fromCents(5490),
    occurredOn: CalendarDate.parse('2026-12-20'),
    installment: null,
    categoryName: 'Restaurantes',
    needsReview: false,
    ignored: false,
    ...overrides,
  };
}

function anInstallment(number: number, occurredOn: string): CreatedPurchase {
  return aCreatedPurchase({
    name: 'Magalu',
    amount: Money.fromCents(15000),
    occurredOn: CalendarDate.parse(occurredOn),
    installment: { number, total: 3, purchasedOn: CalendarDate.parse('2026-12-19') },
  });
}

describe('newPurchasesOf', () => {
  it('shows every purchase, newest first', () => {
    const older = aCreatedPurchase({
      name: 'Posto Shell',
      occurredOn: CalendarDate.parse('2026-12-18'),
    });
    const newer = aCreatedPurchase();

    const { count, shown } = newPurchasesOf([older, newer], SYNCED_AT);

    expect(count).toBe(2);
    expect(shown.map(({ name }) => name)).toEqual(['iFood', 'Posto Shell']);
  });

  it('shows an installment purchase once, by its first installment', () => {
    const installments = [
      anInstallment(2, '2027-01-19'),
      anInstallment(1, '2026-12-19'),
      anInstallment(3, '2027-02-19'),
    ];

    const { count, shown } = newPurchasesOf(installments, SYNCED_AT);

    expect(count).toBe(1);
    expect(shown).toEqual([
      expect.objectContaining({
        name: 'Magalu',
        amount: Money.fromCents(15000),
        installment: { firstNumber: 1, total: 3 },
      }),
    ]);
  });

  it('keeps apart two installment purchases bought on different days', () => {
    const other = {
      ...anInstallment(1, '2026-12-10'),
      installment: { number: 1, total: 3, purchasedOn: CalendarDate.parse('2026-12-10') },
    };

    expect(newPurchasesOf([anInstallment(1, '2026-12-19'), other], SYNCED_AT).count).toBe(2);
  });

  it('groups installments without a purchase date by account, name, amount and count', () => {
    const withoutDate = (number: number, occurredOn: string) => ({
      ...anInstallment(number, occurredOn),
      installment: { number, total: 3, purchasedOn: null },
    });

    const { shown } = newPurchasesOf(
      [withoutDate(2, '2027-01-19'), withoutDate(3, '2027-02-19')],
      SYNCED_AT,
    );

    expect(shown.map(({ installment }) => installment)).toEqual([{ firstNumber: 2, total: 3 }]);
  });

  it(`shows at most ${REPORT_PURCHASE_LIMIT} purchases and counts them all`, () => {
    const purchases = Array.from({ length: REPORT_PURCHASE_LIMIT + 2 }, (_, index) =>
      aCreatedPurchase({ name: `Loja ${index}` }),
    );

    const { count, shown } = newPurchasesOf(purchases, SYNCED_AT);

    expect(count).toBe(REPORT_PURCHASE_LIMIT + 2);
    expect(shown).toHaveLength(REPORT_PURCHASE_LIMIT);
  });

  it('counts the purchases whose category needs review, even those not shown', () => {
    const purchases = Array.from({ length: REPORT_PURCHASE_LIMIT + 1 }, (_, index) =>
      aCreatedPurchase({ name: `Loja ${index}`, needsReview: true }),
    );

    expect(newPurchasesOf(purchases, SYNCED_AT).needsReviewCount).toBe(REPORT_PURCHASE_LIMIT + 1);
  });

  it('keeps when the sync finished', () => {
    expect(newPurchasesOf([], SYNCED_AT)).toEqual({
      syncedAt: SYNCED_AT,
      count: 0,
      shown: [],
      needsReviewCount: 0,
    });
  });
});
