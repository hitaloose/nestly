import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CategoryNotFoundError } from '../../categories/domain/category-errors';
import { aRecurringExpense, HOME_CATEGORY_ID } from '../../recurring/testing/recurring-builders';
import { CategoryLimit } from '../domain/category-limit';
import { BudgetTestWorld } from '../testing/budget-test-world';
import {
  CategorySpendingDetail,
  GetCategorySpendingUseCase,
} from './get-category-spending.use-case';
import { GetMonthBudgetUseCase } from './get-month-budget.use-case';

const MARKET = 'e3ac9f2b-6eb0-4b78-9d34-0fa1b2c3d4e5';
const december = YearMonth.parse('2026-12');

describe('GetCategorySpendingUseCase', () => {
  let world: BudgetTestWorld;
  let getCategorySpending: GetCategorySpendingUseCase;

  beforeEach(async () => {
    world = new BudgetTestWorld();
    await world.addCategory(MARKET, 'Mercado');
    await world.addCategory(HOME_CATEGORY_ID, 'Moradia');
    getCategorySpending = new GetCategorySpendingUseCase(
      world.listCategories,
      world.limits,
      world.spendingCollector,
    );
  });

  const namesOf = ({ purchases }: CategorySpendingDetail) =>
    purchases.map((item) => item.transaction.displayName);

  it('lists the purchases of the category, with its limit and total', async () => {
    await world.limits.save(
      CategoryLimit.create({
        categoryId: MARKET,
        effectiveFrom: december,
        amount: Money.fromCents(100000),
      }),
    );
    await world.addPurchases([
      {
        pluggyTransactionId: 'carrefour',
        merchantName: 'Carrefour',
        amountCents: 85000,
        categoryId: MARKET,
      },
      { pluggyTransactionId: 'other', merchantName: 'Uber', amountCents: 2000 },
    ]);

    const spending = await getCategorySpending.execute(MARKET, december);

    expect(spending.category?.name.value).toBe('Mercado');
    expect(namesOf(spending)).toEqual(['Carrefour']);
    expect(spending.bills).toEqual([]);
    expect(spending.spent.cents).toBe(85000);
    expect(spending.limit?.cents).toBe(100000);
    expect(spending.status).toBe('near_limit');
  });

  it('adds up to the budget total, without ignored purchases or those that paid a bill', async () => {
    await world.expenses.save(aRecurringExpense());
    const imported = await world.addPurchases([
      { pluggyTransactionId: 'rent-pix', amountCents: 180000, categoryId: HOME_CATEGORY_ID },
      { pluggyTransactionId: 'ignored', amountCents: 5000, categoryId: HOME_CATEGORY_ID },
      {
        pluggyTransactionId: 'lamp',
        merchantName: 'Leroy',
        amountCents: 7000,
        categoryId: HOME_CATEGORY_ID,
      },
    ]);
    const ignored = imported.get('ignored')!;
    ignored.ignore();
    await world.transactions.saveMany([ignored]);
    const getMonthBudget = new GetMonthBudgetUseCase(
      world.listCategories,
      world.limits,
      world.spendingCollector,
    );
    await getMonthBudget.execute(december);
    const [entry] = await world.entries.findByMonth(december);
    entry!.settleAsExpected();
    entry!.linkPayment(imported.get('rent-pix')!.id);
    await world.entries.save(entry!);

    const spending = await getCategorySpending.execute(HOME_CATEGORY_ID, december);

    expect(namesOf(spending)).toEqual(['Leroy']);
    expect(spending.bills.map((bill) => bill.expense.name.value)).toEqual(['Aluguel']);
    const budget = await getMonthBudget.execute(december);
    const row = budget.unlimited.find(({ category }) => category.id === HOME_CATEGORY_ID);
    expect(spending.spent.cents).toBe(row?.spent.cents);
    expect(spending.spent.cents).toBe(187000);
  });

  it('lists the purchases without a category', async () => {
    await world.addPurchases([
      { pluggyTransactionId: 'uber', merchantName: 'Uber', amountCents: 2000 },
      { pluggyTransactionId: 'carrefour', amountCents: 85000, categoryId: MARKET },
    ]);

    const spending = await getCategorySpending.execute(null, december);

    expect(spending).toMatchObject({ category: null, limit: null, status: null });
    expect(namesOf(spending)).toEqual(['Uber']);
    expect(spending.spent.cents).toBe(2000);
  });

  it('refuses an unknown category', async () => {
    await expect(getCategorySpending.execute('unknown', december)).rejects.toThrow(
      CategoryNotFoundError,
    );
  });
});
