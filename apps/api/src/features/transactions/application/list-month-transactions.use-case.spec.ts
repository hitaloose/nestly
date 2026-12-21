import { YearMonth } from '@nestly/shared';
import { CreateCategoryUseCase } from '../../categories/application/create-category.use-case';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { InMemoryCategoryRepository } from '../../categories/testing/in-memory-category.repository';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { InMemoryTransactionRepository } from '../testing/in-memory-transaction.repository';
import { AccountUpserter } from './account-upserter';
import { ImportTransactionsUseCase } from './import-transactions.use-case';
import { IncomingTransaction } from './import-transactions.command';
import { ListMonthTransactionsUseCase } from './list-month-transactions.use-case';
import { Transaction } from '../domain/transaction';

const DECEMBER = YearMonth.parse('2026-12');

const BASE: IncomingTransaction = {
  pluggyTransactionId: 'pluggy-ifood',
  pluggyAccountId: 'pluggy-nubank-card',
  description: 'IFD*IFOOD',
  merchantName: 'iFood',
  amountCents: 6490,
  occurredOn: '2026-12-17',
  installment: null,
  pluggyStatus: 'pending',
};

describe('ListMonthTransactionsUseCase', () => {
  let categories: InMemoryCategoryRepository;
  let transactions: InMemoryTransactionRepository;
  let listMonthTransactions: ListMonthTransactionsUseCase;

  beforeEach(async () => {
    const accounts = new InMemoryAccountRepository();
    categories = new InMemoryCategoryRepository();
    transactions = new InMemoryTransactionRepository();
    listMonthTransactions = new ListMonthTransactionsUseCase(
      transactions,
      accounts,
      new ListCategoriesUseCase(categories),
    );
    await new ImportTransactionsUseCase(
      new AccountUpserter(accounts, accounts),
      transactions,
      transactions,
    ).execute({
      accounts: [
        {
          pluggyAccountId: 'pluggy-nubank-card',
          institution: 'Nubank',
          kind: 'credit_card',
          name: 'Nubank Ultravioleta',
        },
      ],
      transactions: [
        BASE,
        {
          ...BASE,
          pluggyTransactionId: 'pluggy-carrefour',
          occurredOn: '2026-12-16',
          amountCents: 24830,
        },
        {
          ...BASE,
          pluggyTransactionId: 'pluggy-refund',
          occurredOn: '2026-12-18',
          amountCents: -1000,
        },
        { ...BASE, pluggyTransactionId: 'pluggy-november', occurredOn: '2026-11-30' },
      ],
    });
  });

  it('lists the month transactions from the newest day, with their account', async () => {
    const result = await listMonthTransactions.execute(DECEMBER);

    expect(result.items.map((item) => item.transaction.pluggyTransactionId)).toEqual([
      'pluggy-refund',
      'pluggy-ifood',
      'pluggy-carrefour',
    ]);
    expect(result.items[0]?.account.institution).toBe('Nubank');
  });

  it('totals the month with refunds subtracted', async () => {
    const result = await listMonthTransactions.execute(DECEMBER);

    expect(result.total.cents).toBe(6490 + 24830 - 1000);
  });

  it('brings the category of classified transactions and none for unclassified ones', async () => {
    const restaurants = await new CreateCategoryUseCase(categories, categories).execute({
      name: 'Restaurantes',
      color: '#A4541A',
    });
    const [ifood] = await transactions.findByPluggyIds(['pluggy-ifood']);
    await transactions.saveMany([
      Transaction.restore({
        id: ifood!.id,
        pluggyTransactionId: ifood!.pluggyTransactionId,
        facts: ifood!.facts,
        categoryId: restaurants.id,
        classificationStatus: 'auto',
        suggestedCategoryIds: [],
        spending: 'counted',
      }),
    ]);

    const result = await listMonthTransactions.execute(DECEMBER);

    const byPluggyId = (id: string) =>
      result.items.find((item) => item.transaction.pluggyTransactionId === id);
    expect(byPluggyId('pluggy-ifood')?.category?.name.value).toBe('Restaurantes');
    expect(byPluggyId('pluggy-carrefour')?.category).toBeNull();
  });

  it('brings the suggested categories of a transaction flagged for review, in order', async () => {
    const createCategory = new CreateCategoryUseCase(categories, categories);
    const restaurants = await createCategory.execute({ name: 'Restaurantes', color: '#A4541A' });
    const market = await createCategory.execute({ name: 'Mercado', color: '#2A5F96' });
    const [ifood] = await transactions.findByPluggyIds(['pluggy-ifood']);
    ifood!.flagForReview(restaurants.id, [restaurants.id, market.id]);
    await transactions.saveMany([ifood!]);

    const result = await listMonthTransactions.execute(DECEMBER);

    const item = result.items.find(
      (each) => each.transaction.pluggyTransactionId === 'pluggy-ifood',
    );
    expect(item?.suggestedCategories.map((category) => category.name.value)).toEqual([
      'Restaurantes',
      'Mercado',
    ]);
  });

  it('answers an empty month', async () => {
    const result = await listMonthTransactions.execute(YearMonth.parse('2027-01'));

    expect(result.items).toEqual([]);
    expect(result.total.cents).toBe(0);
  });
});
