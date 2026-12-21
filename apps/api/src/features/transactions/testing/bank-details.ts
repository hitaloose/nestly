import { BankDetails } from '../domain/bank-details';

/** The details of a card purchase at a restaurant. */
export function aBankDetails(overrides: Partial<BankDetails> = {}): BankDetails {
  return {
    purchasedAt: '2026-12-17T15:20:00.000Z',
    cardLastDigits: '1234',
    merchant: { businessName: 'IFOOD.COM S.A.', cnpj: '14.380.200/0001-21', mcc: '5812' },
    paymentMethod: null,
    receiver: null,
    originalAmount: null,
    ...overrides,
  };
}
