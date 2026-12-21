import { Transaction } from 'pluggy-sdk';
import cardTransactions from './fixtures/transactions-nubank-card.json';
import checkingTransactions from './fixtures/transactions-nubank-checking.json';
import { toBankDetails } from './pluggy-transaction-details';

const [ifood, , steam] = cardTransactions as unknown as Transaction[];
const [pixJoao] = checkingTransactions as unknown as Transaction[];

function withCardMetadata(metadata: Record<string, unknown>): Transaction {
  return { ...ifood!, creditCardMetadata: metadata } as Transaction;
}

function paidThrough(paymentMethod: string, operationType: string | null = null): Transaction {
  return {
    ...pixJoao!,
    operationType,
    paymentData: { ...pixJoao!.paymentData!, paymentMethod },
  };
}

function receivedBy(receiver: Record<string, unknown> | undefined): Transaction {
  return {
    ...pixJoao!,
    paymentData: { ...pixJoao!.paymentData!, receiver },
  } as Transaction;
}

describe('toBankDetails', () => {
  it('tells when a card purchase was made, with which card and at what kind of store', () => {
    const purchase = withCardMetadata({
      transactionDateTime: new Date('2026-12-17T15:20:00.000Z'),
      cardNumber: '1234',
      payeeMCC: 742,
    });

    expect(toBankDetails(purchase)).toEqual({
      purchasedAt: '2026-12-17T15:20:00.000Z',
      cardLastDigits: '1234',
      merchant: {
        businessName: 'IFOOD.COM AGENCIA DE RESTAURANTES ONLINE S.A.',
        cnpj: '14.380.200/0001-21',
        mcc: '0742',
      },
      paymentMethod: null,
      receiver: null,
      originalAmount: null,
    });
  });

  it('reads the moment of the purchase when the bank sends it as text', () => {
    const purchase = withCardMetadata({ transactionDateTime: '2026-12-17T12:20:00-03:00' });

    expect(toBankDetails(purchase).purchasedAt).toBe('2026-12-17T15:20:00.000Z');
  });

  it('leaves the time out when the bank only knows the day', () => {
    const midnight = withCardMetadata({
      transactionDateTime: new Date('2026-12-17T03:00:00.000Z'),
    });

    expect(toBankDetails(midnight).purchasedAt).toBeNull();
    expect(toBankDetails(withCardMetadata({})).purchasedAt).toBeNull();
  });

  it('leaves out a moment it cannot read', () => {
    expect(
      toBankDetails(withCardMetadata({ transactionDateTime: 'yesterday' })).purchasedAt,
    ).toBeNull();
  });

  it('keeps only the last digits of a longer card number', () => {
    expect(toBankDetails(withCardMetadata({ cardNumber: 'xxxx8670' })).cardLastDigits).toBe('8670');
  });

  it('takes the moment of a checking account payment from its date', () => {
    expect(toBankDetails(pixJoao!).purchasedAt).toBe('2026-12-17T13:10:00.000Z');
  });

  it('names who received a payment, masking the CPF', () => {
    expect(toBankDetails(pixJoao!).receiver).toEqual({
      name: 'Joao Silva',
      document: '***.654.321-**',
    });
  });

  it('keeps the CNPJ of a company that received a payment', () => {
    const payment = receivedBy({ documentNumber: { type: 'CNPJ', value: '14380200000121' } });

    expect(toBankDetails(payment).receiver).toEqual({
      name: null,
      document: '14.380.200/0001-21',
    });
  });

  it('does not repeat the store as the receiver', () => {
    const payment = {
      ...receivedBy({ documentNumber: { type: 'CNPJ', value: '14.380.200/0001-21' } }),
      merchant: ifood!.merchant,
    };

    expect(toBankDetails(payment).receiver).toBeNull();
    expect(toBankDetails(payment).merchant?.cnpj).toBe('14.380.200/0001-21');
  });

  it('has no receiver when the bank tells nothing about it', () => {
    expect(toBankDetails(receivedBy({ accountNumber: '1' })).receiver).toBeNull();
    expect(toBankDetails(receivedBy(undefined)).receiver).toBeNull();
  });

  it.each([
    ['PIX', 'PIX', 'pix'],
    ['BOLETO', 'BOLETO', 'boleto'],
    ['TEF', 'TRANSFERENCIA_MESMA_INSTITUICAO', 'transfer'],
    ['OTHER', 'CARTAO', 'debit_card'],
    ['OTHER', 'OUTROS', null],
  ])('maps the payment method %s of the operation %s to %s', (method, operation, expected) => {
    expect(toBankDetails(paidThrough(method, operation)).paymentMethod).toBe(expected);
  });

  it('keeps the original amount of a purchase abroad', () => {
    expect(toBankDetails(steam!).originalAmount).toEqual({ currency: 'USD', amountCents: 999 });
  });
});
