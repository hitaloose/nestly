import { FakeBankItem } from './fake-bank-data-source';

export const OWNER_DOCUMENT = '123.456.789-00';

export function nubankItem(): FakeBankItem {
  return {
    item: {
      itemId: 'item-nubank',
      institution: 'Nubank',
      status: 'active',
      consentExpiresAt: new Date('2027-03-12T00:00:00.000Z'),
    },
    accounts: [
      {
        pluggyAccountId: 'nubank-card',
        kind: 'credit_card',
        name: 'Nubank Ultravioleta',
        ownerDocument: OWNER_DOCUMENT,
        billingCycle: { closeDate: '2026-12-27', dueDate: '2027-01-03' },
      },
    ],
    transactions: [
      {
        pluggyTransactionId: 'nubank-ifood',
        pluggyAccountId: 'nubank-card',
        description: 'IFD*IFOOD',
        merchantName: 'iFood',
        amountCents: 6490,
        occurredOn: '2026-12-17',
        installment: null,
        pluggyStatus: 'pending',
        operationType: null,
        category: null,
        receiverDocument: null,
        billId: null,
        billForecastMonth: null,
      },
      {
        pluggyTransactionId: 'nubank-bill-payment',
        pluggyAccountId: 'nubank-card',
        description: 'Pagamento recebido',
        merchantName: null,
        amountCents: -150000,
        occurredOn: '2026-12-10',
        installment: null,
        pluggyStatus: 'posted',
        operationType: 'PAGAMENTO_FATURA',
        category: null,
        receiverDocument: null,
        billId: null,
        billForecastMonth: null,
      },
    ],
  };
}

export function mercadoPagoItem(): FakeBankItem {
  return {
    item: {
      itemId: 'item-mercado-pago',
      institution: 'Mercado Pago',
      status: 'needs_action',
      consentExpiresAt: null,
    },
    accounts: [
      {
        pluggyAccountId: 'mp-checking',
        kind: 'checking',
        name: 'Conta Mercado Pago',
        ownerDocument: OWNER_DOCUMENT,
        billingCycle: null,
      },
    ],
    transactions: [
      {
        pluggyTransactionId: 'mp-shell',
        pluggyAccountId: 'mp-checking',
        description: 'PIX POSTO SHELL',
        merchantName: 'Posto Shell',
        amountCents: -10000,
        occurredOn: '2026-12-17',
        installment: null,
        pluggyStatus: 'posted',
        operationType: 'PIX',
        category: null,
        receiverDocument: '11.222.333/0001-44',
        billId: null,
        billForecastMonth: null,
      },
      {
        pluggyTransactionId: 'mp-salary',
        pluggyAccountId: 'mp-checking',
        description: 'Salário',
        merchantName: null,
        amountCents: 500000,
        occurredOn: '2026-12-05',
        installment: null,
        pluggyStatus: 'posted',
        operationType: 'TED',
        category: null,
        receiverDocument: OWNER_DOCUMENT,
        billId: null,
        billForecastMonth: null,
      },
    ],
  };
}

// A Nubank card with a bill the bank closed and an installment purchase posted to it.
export function nubankItemWithClosedBill(): FakeBankItem {
  const base = nubankItem();
  return {
    ...base,
    transactions: [
      ...base.transactions,
      {
        pluggyTransactionId: 'nubank-magalu-3',
        pluggyAccountId: 'nubank-card',
        description: 'MAGAZINELUIZA 03/10',
        merchantName: 'Magazine Luiza',
        amountCents: 3990,
        occurredOn: '2026-11-20',
        installment: { number: 3, total: 10 },
        pluggyStatus: 'posted',
        operationType: null,
        category: null,
        receiverDocument: null,
        billId: 'pluggy-bill-dec',
        billForecastMonth: null,
      },
    ],
    bills: [
      {
        pluggyBillId: 'pluggy-bill-dec',
        pluggyAccountId: 'nubank-card',
        dueDate: '2026-12-03',
        closingDate: '2026-11-26',
        totalCents: 128460,
        paidCents: 128460,
        payments: [{ amountCents: 128460, paidOn: '2026-12-02' }],
      },
    ],
  };
}
