import { TransactionNotFoundError } from '../domain/transaction-errors';
import { aPurchase, importPurchases } from '../testing/import-purchases';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import { GetTransactionUseCase } from './get-transaction.use-case';
import { ListReclassifiableByMerchantUseCase } from './list-reclassifiable-by-merchant.use-case';
import { ListUnclassifiedTransactionsUseCase } from './list-unclassified-transactions.use-case';
import { SaveTransactionClassificationsUseCase } from './save-transaction-classifications.use-case';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('transaction classification use cases', () => {
  let accounts: InMemoryAccountRepository;
  let transactions: InMemoryTransactionRepository;

  beforeEach(() => {
    accounts = new InMemoryAccountRepository();
    transactions = new InMemoryTransactionRepository();
  });

  function idOf(imported: Map<string, { id: string }>, pluggyId: string): string {
    const found = imported.get(pluggyId);
    if (!found) {
      throw new Error(`${pluggyId} was not imported`);
    }
    return found.id;
  }

  describe('ListUnclassifiedTransactionsUseCase', () => {
    it('lists the unclassified transactions with their account', async () => {
      const imported = await importPurchases({ accounts, transactions }, [
        aPurchase(),
        aPurchase({ pluggyTransactionId: 'pluggy-uber', merchantName: 'Uber' }),
      ]);
      const uber = imported.get('pluggy-uber')!;
      uber.classifyAutomatically('category-transport');
      await transactions.saveMany([uber]);

      const pending = await new ListUnclassifiedTransactionsUseCase(
        transactions,
        accounts,
      ).execute();

      expect(pending.map((item) => item.transaction.displayName)).toEqual(['iFood']);
      expect(pending[0]?.account.institution).toBe('Nubank');
    });
  });

  describe('ListReclassifiableByMerchantUseCase', () => {
    it('lists the transactions of the merchant that are not manual', async () => {
      const imported = await importPurchases({ accounts, transactions }, [
        aPurchase(),
        aPurchase({ pluggyTransactionId: 'pluggy-ifood-2', merchantName: 'IFOOD' }),
        aPurchase({ pluggyTransactionId: 'pluggy-uber', merchantName: 'Uber' }),
      ]);
      const manual = imported.get('pluggy-ifood-2')!;
      manual.categorizeManually('category-restaurants');
      await transactions.saveMany([manual]);

      const found = await new ListReclassifiableByMerchantUseCase(transactions).execute('ifood');

      expect(found.map((transaction) => transaction.pluggyTransactionId)).toEqual(['pluggy-ifood']);
    });
  });

  describe('GetTransactionUseCase', () => {
    it('finds a transaction by id', async () => {
      const imported = await importPurchases({ accounts, transactions }, [aPurchase()]);
      const id = idOf(imported, 'pluggy-ifood');

      const found = await new GetTransactionUseCase(transactions).execute(id);

      expect(found.id).toBe(id);
    });

    it('fails for an unknown transaction', async () => {
      await expect(new GetTransactionUseCase(transactions).execute(UNKNOWN_ID)).rejects.toThrow(
        TransactionNotFoundError,
      );
    });
  });

  describe('SaveTransactionClassificationsUseCase', () => {
    it('applies each decision to its transaction', async () => {
      const imported = await importPurchases({ accounts, transactions }, [
        aPurchase(),
        aPurchase({ pluggyTransactionId: 'pluggy-uber', merchantName: 'Uber' }),
        aPurchase({ pluggyTransactionId: 'pluggy-pag', merchantName: 'Pag*JoaoSilva' }),
      ]);

      await new SaveTransactionClassificationsUseCase(transactions, transactions).execute([
        { transactionId: idOf(imported, 'pluggy-ifood'), kind: 'auto', categoryId: 'restaurants' },
        {
          transactionId: idOf(imported, 'pluggy-pag'),
          kind: 'review',
          categoryId: 'leisure',
          suggestedCategoryIds: ['leisure', 'home'],
        },
        { transactionId: idOf(imported, 'pluggy-uber'), kind: 'manual', categoryId: 'transport' },
      ]);

      const saved = await transactions.findByPluggyIds([
        'pluggy-ifood',
        'pluggy-pag',
        'pluggy-uber',
      ]);
      const state = Object.fromEntries(
        saved.map((each) => [
          each.pluggyTransactionId,
          [each.classificationStatus, each.categoryId, each.suggestedCategoryIds],
        ]),
      );
      expect(state).toEqual({
        'pluggy-ifood': ['auto', 'restaurants', []],
        'pluggy-pag': ['needs_review', 'leisure', ['leisure', 'home']],
        'pluggy-uber': ['manual', 'transport', []],
      });
    });

    it('fails for an unknown transaction', async () => {
      const save = new SaveTransactionClassificationsUseCase(transactions, transactions);

      await expect(
        save.execute([{ transactionId: UNKNOWN_ID, kind: 'auto', categoryId: 'restaurants' }]),
      ).rejects.toThrow(TransactionNotFoundError);
    });
  });
});
