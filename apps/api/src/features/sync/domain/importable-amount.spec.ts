import { ExternalTransaction, importableAmountCents } from './importable-amount';

const CARD_PURCHASE: ExternalTransaction = {
  accountKind: 'credit_card',
  amountCents: 6490,
  operationType: null,
  category: null,
  receiverDocument: null,
  accountOwnerDocument: '123.456.789-00',
};

const CHECKING_DEBIT: ExternalTransaction = {
  ...CARD_PURCHASE,
  accountKind: 'checking',
  amountCents: -10000,
  operationType: 'PIX',
  receiverDocument: '987.654.321-00',
};

describe('importableAmountCents', () => {
  describe('on a credit card', () => {
    it('imports a purchase as a positive amount', () => {
      expect(importableAmountCents(CARD_PURCHASE)).toBe(6490);
    });

    it('imports a refund as a negative amount', () => {
      expect(importableAmountCents({ ...CARD_PURCHASE, amountCents: -2000 })).toBe(-2000);
    });

    it('skips the bill payment credited to the card', () => {
      expect(
        importableAmountCents({
          ...CARD_PURCHASE,
          amountCents: -150000,
          operationType: 'PAGAMENTO_FATURA',
        }),
      ).toBeNull();
    });

    it('skips a credit Pluggy categorizes as a card payment', () => {
      expect(
        importableAmountCents({
          ...CARD_PURCHASE,
          amountCents: -150000,
          category: 'Credit card payment',
        }),
      ).toBeNull();
    });

    it('skips a zero amount', () => {
      expect(importableAmountCents({ ...CARD_PURCHASE, amountCents: 0 })).toBeNull();
    });
  });

  describe('on a checking account', () => {
    it('imports a debit as a positive amount', () => {
      expect(importableAmountCents(CHECKING_DEBIT)).toBe(10000);
    });

    it('skips money received', () => {
      expect(importableAmountCents({ ...CHECKING_DEBIT, amountCents: 500000 })).toBeNull();
    });

    it('skips the payment of a card bill', () => {
      expect(
        importableAmountCents({ ...CHECKING_DEBIT, operationType: 'PAGAMENTO_FATURA' }),
      ).toBeNull();
    });

    it('skips a transfer to an account of the same owner, whatever the document format', () => {
      expect(
        importableAmountCents({ ...CHECKING_DEBIT, receiverDocument: '12345678900' }),
      ).toBeNull();
    });

    it('imports a debit when the owner document is unknown', () => {
      expect(importableAmountCents({ ...CHECKING_DEBIT, accountOwnerDocument: null })).toBe(10000);
    });
  });
});
