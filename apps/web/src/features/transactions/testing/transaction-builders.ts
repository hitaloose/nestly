import type { TransactionResponse } from '@nestly/shared';

let nextId = 1;

export function aTransaction(overrides: Partial<TransactionResponse> = {}): TransactionResponse {
  return {
    id: `tx-${nextId++}`,
    displayName: 'iFood',
    description: 'IFD*IFOOD',
    amountCents: 6490,
    occurredOn: '2026-12-17',
    institution: 'Nubank',
    accountName: 'Nubank Ultravioleta',
    accountKind: 'credit_card',
    installment: null,
    category: null,
    classificationStatus: 'unclassified',
    suggestedCategories: [],
    ignored: false,
    pending: false,
    details: null,
    ...overrides,
  };
}
