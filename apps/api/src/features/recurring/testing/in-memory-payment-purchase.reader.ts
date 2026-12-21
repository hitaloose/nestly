import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import {
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from '../application/ports/payment-purchase.reader';

export class InMemoryPaymentPurchaseReader implements PaymentPurchaseReader {
  private readonly purchases = new Map<string, PaymentPurchaseDetails>();

  add(purchase: PaymentPurchaseDetails): PaymentPurchaseDetails {
    this.purchases.set(purchase.id, purchase);
    return purchase;
  }

  async findByIds(ids: readonly string[]): Promise<PaymentPurchaseDetails[]> {
    return [...this.purchases.values()].filter((purchase) => ids.includes(purchase.id));
  }

  async findInMonths(months: readonly YearMonth[]): Promise<PaymentPurchaseDetails[]> {
    const wanted = new Set(months.map((month) => month.toString()));
    return [...this.purchases.values()].filter((purchase) =>
      wanted.has(purchase.occurredOn.slice(0, 'YYYY-MM'.length)),
    );
  }
}

export function aPaymentPurchase(
  overrides: Partial<PaymentPurchaseDetails> = {},
): PaymentPurchaseDetails {
  return {
    id: 'rent-pix',
    amount: Money.fromCents(180000),
    occurredOn: '2026-12-05',
    displayName: 'Pix Imobiliária Lar',
    institution: 'Nubank',
    accountId: 'nubank-checking',
    isInstallment: false,
    ...overrides,
  };
}
