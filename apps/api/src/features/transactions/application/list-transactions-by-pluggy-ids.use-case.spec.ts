import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { aPurchase, importPurchases } from '../testing/import-purchases';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import { ListTransactionsByPluggyIdsUseCase } from './list-transactions-by-pluggy-ids.use-case';

describe('ListTransactionsByPluggyIdsUseCase', () => {
  it('brings the transactions of the given Pluggy ids with their account', async () => {
    const accounts = new InMemoryAccountRepository();
    const transactions = new InMemoryTransactionRepository();
    await importPurchases({ accounts, transactions }, [
      aPurchase({ pluggyTransactionId: 'pluggy-magalu' }),
      aPurchase({ pluggyTransactionId: 'pluggy-ifood' }),
    ]);

    const found = await new ListTransactionsByPluggyIdsUseCase(transactions, accounts).execute([
      'pluggy-magalu',
      'pluggy-unknown',
    ]);

    expect(found.map((item) => item.transaction.pluggyTransactionId)).toEqual(['pluggy-magalu']);
    expect(found[0]?.account.kind).toBe('credit_card');
  });
});
