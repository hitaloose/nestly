import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { aPurchase, importPurchases } from '../testing/import-purchases';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import { ListTransactionsByIdsUseCase } from './list-transactions-by-ids.use-case';

describe('ListTransactionsByIdsUseCase', () => {
  it('brings the transactions asked for with their account, ignoring unknown ids', async () => {
    const accounts = new InMemoryAccountRepository();
    const transactions = new InMemoryTransactionRepository();
    const imported = await importPurchases({ accounts, transactions }, [
      aPurchase({ pluggyTransactionId: 'pluggy-rent-pix' }),
      aPurchase({ pluggyTransactionId: 'pluggy-ifood' }),
    ]);
    const rentPix = imported.get('pluggy-rent-pix')!;

    const found = await new ListTransactionsByIdsUseCase(transactions, accounts).execute([
      rentPix.id,
      '00000000-0000-4000-8000-000000000000',
    ]);

    expect(found.map((item) => item.transaction.id)).toEqual([rentPix.id]);
    expect(found[0]?.account.institution).toBe('Nubank');
  });
});
