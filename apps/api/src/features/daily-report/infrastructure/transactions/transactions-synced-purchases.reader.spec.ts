import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { ListCategoriesUseCase } from '../../../categories/application/list-categories.use-case';
import { Category } from '../../../categories/domain/category';
import { CategoryColor } from '../../../categories/domain/category-color';
import { CategoryName } from '../../../categories/domain/category-name';
import { InMemoryCategoryRepository } from '../../../categories/testing/in-memory-category.repository';
import { GetLastSyncRunUseCase } from '../../../sync/application/get-last-sync-run.use-case';
import { InMemorySyncRunRepository } from '../../../sync/testing/in-memory-sync-run.repository';
import { ListTransactionsByIdsUseCase } from '../../../transactions/application/list-transactions-by-ids.use-case';
import { Transaction } from '../../../transactions/domain/transaction';
import { InMemoryAccountRepository } from '../../../transactions/testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../../../transactions/testing/in-memory-transaction.repository';
import { aPurchase, importPurchases } from '../../../transactions/testing/import-purchases';
import { TransactionsSyncedPurchasesReader } from './transactions-synced-purchases.reader';

const RESTAURANTS_ID = '6c4f5e7d-8091-42a3-bdc4-e5f607182934';
const SYNCED_AT = new Date('2026-12-21T10:02:00.000Z');

describe('TransactionsSyncedPurchasesReader', () => {
  let accounts: InMemoryAccountRepository;
  let transactions: InMemoryTransactionRepository;
  let syncRuns: InMemorySyncRunRepository;
  let reader: TransactionsSyncedPurchasesReader;

  beforeEach(async () => {
    accounts = new InMemoryAccountRepository();
    transactions = new InMemoryTransactionRepository();
    syncRuns = new InMemorySyncRunRepository();
    const categories = new InMemoryCategoryRepository();
    await categories.save(
      Category.create({
        id: RESTAURANTS_ID,
        name: CategoryName.create('Restaurantes'),
        color: CategoryColor.create('#A4541A'),
      }),
    );
    reader = new TransactionsSyncedPurchasesReader(
      new GetLastSyncRunUseCase(syncRuns),
      new ListTransactionsByIdsUseCase(transactions, accounts),
      new ListCategoriesUseCase(categories),
    );
  });

  async function syncPurchases(
    ...purchases: Parameters<typeof aPurchase>[0][]
  ): Promise<Transaction[]> {
    const imported = await importPurchases({ accounts, transactions }, purchases.map(aPurchase));
    const created = [...imported.values()];
    await syncRuns.save({
      startedAt: SYNCED_AT,
      finishedAt: SYNCED_AT,
      createdTransactionIds: created.map(({ id }) => id),
      updated: 0,
    });
    return created;
  }

  it('has no purchases before the first sync', async () => {
    expect(await reader.lastSync()).toEqual({ syncedAt: null, purchases: [] });
  });

  it('describes each purchase the last sync created', async () => {
    await syncPurchases({
      installment: { number: 1, total: 3, purchasedOn: '2026-12-16' },
    });

    expect(await reader.lastSync()).toEqual({
      syncedAt: SYNCED_AT,
      purchases: [
        {
          accountId: expect.any(String),
          institution: 'Nubank',
          name: 'iFood',
          amount: expect.objectContaining({ cents: 6490 }),
          occurredOn: CalendarDate.parse('2026-12-17'),
          installment: { number: 1, total: 3, purchasedOn: CalendarDate.parse('2026-12-16') },
          categoryName: null,
          needsReview: false,
          ignored: false,
        },
      ],
    });
  });

  it('names the category and tells whether it needs review or was ignored', async () => {
    const [ifood] = await syncPurchases({});
    ifood!.flagForReview(RESTAURANTS_ID, [RESTAURANTS_ID]);
    ifood!.ignore();
    await transactions.saveMany([ifood!]);

    const { purchases } = await reader.lastSync();

    expect(purchases[0]).toMatchObject({
      categoryName: 'Restaurantes',
      needsReview: true,
      ignored: true,
    });
  });
});
