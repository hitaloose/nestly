import type { TransactionDetailsResponse } from '@nestly/shared';
import { aTransaction } from '../testing/transaction-builders';
import { purchaseDetailsOf } from './purchase-details';

const NO_DETAILS: TransactionDetailsResponse = {
  purchasedAt: null,
  cardLastDigits: null,
  merchant: null,
  paymentMethod: null,
  receiver: null,
  originalAmount: null,
};

function detailsOf(...args: Parameters<typeof purchaseDetailsOf>): Record<string, string> {
  return Object.fromEntries(purchaseDetailsOf(...args).map(({ label, value }) => [label, value]));
}

describe('purchaseDetailsOf', () => {
  it('describes a card purchase with everything the bank tells', () => {
    const purchase = aTransaction({
      pending: true,
      details: {
        ...NO_DETAILS,
        purchasedAt: '2026-12-17T15:20:00.000Z',
        cardLastDigits: '1234',
        merchant: { businessName: 'IFOOD.COM S.A.', cnpj: '14.380.200/0001-21', mcc: '5812' },
      },
    });

    expect(purchaseDetailsOf(purchase, null)).toEqual([
      { label: 'Data', value: '17/12/2026 às 12:20' },
      { label: 'Cartão', value: 'Nubank Ultravioleta · final 1234' },
      { label: 'No extrato', value: 'IFD*IFOOD' },
      { label: 'Razão social', value: 'IFOOD.COM S.A.' },
      { label: 'CNPJ', value: '14.380.200/0001-21' },
      { label: 'Ramo', value: 'Restaurante' },
      { label: 'Situação', value: 'Pendente' },
    ]);
  });

  it('shows only the basics of a purchase the bank tells nothing else about', () => {
    const purchase = aTransaction({ displayName: 'IFD*IFOOD', details: null });

    expect(purchaseDetailsOf(purchase, null)).toEqual([
      { label: 'Data', value: '17/12/2026' },
      { label: 'Cartão', value: 'Nubank Ultravioleta' },
      { label: 'Situação', value: 'Confirmada pelo banco' },
    ]);
  });

  it('names the bank when the account name does not tell it', () => {
    const purchase = aTransaction({ institution: 'Mercado Pago', accountName: 'Visa Gold' });

    expect(detailsOf(purchase, null)['Cartão']).toBe('Mercado Pago · Visa Gold');
  });

  it('tells how a payment was made, who received it and the bill it paid', () => {
    const payment = aTransaction({
      accountKind: 'checking',
      accountName: 'Conta Nubank',
      details: {
        ...NO_DETAILS,
        paymentMethod: 'pix',
        receiver: { name: 'Joao Silva', document: '***.654.321-**' },
      },
    });

    expect(detailsOf(payment, 'Aluguel')).toMatchObject({
      Conta: 'Conta Nubank',
      Forma: 'Pix',
      'Quem recebeu': 'Joao Silva · ***.654.321-**',
      'Conta paga': 'Aluguel',
    });
  });

  it('separates the date of an installment from the moment of the purchase', () => {
    const installment = aTransaction({
      occurredOn: '2026-12-16',
      installment: { number: 3, total: 10, purchasedOn: '2026-10-14' },
      details: { ...NO_DETAILS, purchasedAt: '2026-10-14T17:32:00.000Z' },
    });

    expect(detailsOf(installment, null)).toMatchObject({
      Data: '16/12/2026',
      Parcela: '3 de 10',
      'Compra feita em': '14/10/2026 às 14:32',
    });
  });

  it('falls back to the day of the purchase of an installment without its time', () => {
    const installment = aTransaction({
      installment: { number: 3, total: 10, purchasedOn: '2026-10-14' },
    });

    expect(detailsOf(installment, null)['Compra feita em']).toBe('14/10/2026');
  });

  it('shows the original amount of a purchase abroad', () => {
    const purchase = aTransaction({
      details: { ...NO_DETAILS, originalAmount: { currency: 'USD', amountCents: 999 } },
    });

    expect(detailsOf(purchase, null)['Valor original']).toMatch(/^US\$\s9,99$/);
  });

  it('shows the code of a kind of store it has no name for', () => {
    const purchase = aTransaction({
      details: { ...NO_DETAILS, merchant: { businessName: null, cnpj: null, mcc: '1234' } },
    });

    expect(detailsOf(purchase, null)['Ramo']).toBe('Código 1234');
  });
});
