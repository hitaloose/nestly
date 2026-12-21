import { Account, CreditCardBills, Item, Transaction } from 'pluggy-sdk';
import accounts from './fixtures/accounts-nubank.json';
import bills from './fixtures/bills-nubank-card.json';
import item from './fixtures/item-nubank.json';
import cardTransactions from './fixtures/transactions-nubank-card.json';
import checkingTransactions from './fixtures/transactions-nubank-checking.json';
import { toBankAccount, toBankBill, toBankItem, toBankTransaction } from './pluggy-mappers';

const recordedItem = item as unknown as Item;
const [recordedCard, recordedChecking] = accounts.results as unknown as Account[];
const [ifood, magalu, steam] = cardTransactions as unknown as Transaction[];
const [pixJoao] = checkingTransactions as unknown as Transaction[];
const [decemberBill, novemberBill] = bills.results as unknown as CreditCardBills[];

describe('Pluggy mappers', () => {
  describe('toBankItem', () => {
    it('takes the institution from the connector and the consent expiry', () => {
      expect(toBankItem(recordedItem)).toEqual({
        itemId: 'item-nubank',
        institution: 'Nubank',
        status: 'active',
        consentExpiresAt: new Date('2027-03-12T03:00:00.000Z'),
      });
    });

    it.each([
      ['UPDATED', 'active'],
      ['UPDATING', 'active'],
      ['MERGING', 'active'],
      ['LOGIN_ERROR', 'needs_action'],
      ['WAITING_USER_INPUT', 'needs_action'],
      ['WAITING_USER_ACTION', 'needs_action'],
      ['OUTDATED', 'outdated'],
    ])('maps the item status %s to %s', (status, expected) => {
      expect(toBankItem({ ...recordedItem, status } as Item).status).toBe(expected);
    });

    it('accepts an item without consent expiry', () => {
      expect(toBankItem({ ...recordedItem, consentExpiresAt: null }).consentExpiresAt).toBeNull();
    });
  });

  describe('toBankAccount', () => {
    it('maps a credit card with its owner document and billing cycle', () => {
      expect(toBankAccount(recordedCard!)).toEqual({
        pluggyAccountId: 'nubank-card',
        kind: 'credit_card',
        name: 'Nubank Ultravioleta',
        ownerDocument: '123.456.789-00',
        billingCycle: { closeDate: '2026-12-27', dueDate: '2027-01-03' },
      });
    });

    it('maps a bank account as checking, without billing cycle', () => {
      expect(toBankAccount(recordedChecking!)).toMatchObject({
        kind: 'checking',
        ownerDocument: null,
        billingCycle: null,
      });
    });

    it('reads the billing cycle dates as calendar days, whatever their time', () => {
      const card = {
        ...recordedCard!,
        creditData: {
          ...recordedCard!.creditData!,
          balanceCloseDate: new Date('2026-12-27T00:00:00.000Z'),
          balanceDueDate: new Date('2027-01-03T00:00:00.000Z'),
        },
      };

      expect(toBankAccount(card).billingCycle).toEqual({
        closeDate: '2026-12-27',
        dueDate: '2027-01-03',
      });
    });

    it('leaves the billing cycle out when the card misses one of its dates', () => {
      const card = {
        ...recordedCard!,
        creditData: { ...recordedCard!.creditData!, balanceDueDate: null },
      };

      expect(toBankAccount(card).billingCycle).toBeNull();
    });
  });

  describe('toBankTransaction', () => {
    it('maps a card purchase in cents with the merchant and the São Paulo date', () => {
      expect(toBankTransaction(ifood!)).toEqual({
        pluggyTransactionId: 'tx-ifood',
        pluggyAccountId: 'nubank-card',
        description: 'IFD*IFOOD',
        merchantName: 'iFood',
        amountCents: 6490,
        occurredOn: '2026-12-17',
        installment: null,
        pluggyStatus: 'pending',
        operationType: null,
        category: 'Food delivery',
        receiverDocument: null,
        billId: null,
        billForecastMonth: '2027-01',
        details: expect.objectContaining({
          merchant: expect.objectContaining({ cnpj: '14.380.200/0001-21' }),
        }),
      });
    });

    it('keeps the bill of a posted card transaction', () => {
      expect(toBankTransaction(magalu!)).toMatchObject({
        billId: 'bill-dec',
        billForecastMonth: null,
      });
    });

    it('converts midnight in São Paulo to the right local date', () => {
      expect(toBankTransaction(magalu!).occurredOn).toBe('2026-12-16');
    });

    it('keeps the installment of a parceled purchase', () => {
      expect(toBankTransaction(magalu!)).toMatchObject({
        installment: { number: 3, total: 10, purchasedOn: null },
        pluggyStatus: 'posted',
        merchantName: null,
      });
    });

    it('keeps the purchase date the bank sends with an installment', () => {
      const withPurchaseDate = {
        ...magalu!,
        creditCardMetadata: {
          installmentNumber: 2,
          totalInstallments: 4,
          purchaseDate: new Date('2026-11-27T00:00:00.000Z'),
        },
      } as Transaction;

      expect(toBankTransaction(withPurchaseDate).installment).toEqual({
        number: 2,
        total: 4,
        purchasedOn: '2026-11-27',
      });
    });

    it('treats a single installment as a regular purchase', () => {
      expect(toBankTransaction(steam!).installment).toBeNull();
    });

    it('uses the amount in the account currency for purchases abroad', () => {
      expect(toBankTransaction(steam!).amountCents).toBe(5543);
    });

    it('keeps the bank sign and the receiver document of a checking debit', () => {
      expect(toBankTransaction(pixJoao!)).toMatchObject({
        amountCents: -2250,
        operationType: 'PIX',
        receiverDocument: '987.654.321-00',
      });
    });

    it('rounds floating point amounts to whole cents', () => {
      expect(toBankTransaction({ ...ifood!, amount: 0.1 + 0.2 }).amountCents).toBe(30);
    });

    it('ignores an inconsistent installment instead of failing the sync', () => {
      const broken = {
        ...magalu!,
        creditCardMetadata: { installmentNumber: 11, totalInstallments: 10 },
      };

      expect(toBankTransaction(broken).installment).toBeNull();
    });
  });

  describe('toBankBill', () => {
    it('maps a bill in cents with its calendar dates and the sum of its payments', () => {
      expect(toBankBill(decemberBill!, 'nubank-card')).toEqual({
        pluggyBillId: 'bill-dec',
        pluggyAccountId: 'nubank-card',
        dueDate: '2026-12-03',
        closingDate: '2026-11-26',
        totalCents: 128460,
        paidCents: 128460,
        payments: [
          { amountCents: 100000, paidOn: '2026-12-02' },
          { amountCents: 28460, paidOn: '2026-12-03' },
        ],
      });
    });

    it('accepts a bill without closing date or payments', () => {
      expect(toBankBill(novemberBill!, 'nubank-card')).toMatchObject({
        closingDate: null,
        totalCents: 98010,
        paidCents: 0,
      });
    });
  });
});
