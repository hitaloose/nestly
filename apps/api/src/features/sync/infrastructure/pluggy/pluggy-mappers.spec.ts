import { Account, Item, Transaction } from 'pluggy-sdk';
import accounts from './fixtures/accounts-nubank.json';
import item from './fixtures/item-nubank.json';
import cardTransactions from './fixtures/transactions-nubank-card.json';
import checkingTransactions from './fixtures/transactions-nubank-checking.json';
import { toBankAccount, toBankItem, toBankTransaction } from './pluggy-mappers';

const recordedItem = item as unknown as Item;
const [recordedCard, recordedChecking] = accounts.results as unknown as Account[];
const [ifood, magalu, steam] = cardTransactions as unknown as Transaction[];
const [pixJoao] = checkingTransactions as unknown as Transaction[];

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
    it('maps a credit card with its owner document', () => {
      expect(toBankAccount(recordedCard!)).toEqual({
        pluggyAccountId: 'nubank-card',
        kind: 'credit_card',
        name: 'Nubank Ultravioleta',
        ownerDocument: '123.456.789-00',
      });
    });

    it('maps a bank account as checking', () => {
      expect(toBankAccount(recordedChecking!)).toMatchObject({
        kind: 'checking',
        ownerDocument: null,
      });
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
      });
    });

    it('converts midnight in São Paulo to the right local date', () => {
      expect(toBankTransaction(magalu!).occurredOn).toBe('2026-12-16');
    });

    it('keeps the installment of a parceled purchase', () => {
      expect(toBankTransaction(magalu!)).toMatchObject({
        installment: { number: 3, total: 10 },
        pluggyStatus: 'posted',
        merchantName: null,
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
});
