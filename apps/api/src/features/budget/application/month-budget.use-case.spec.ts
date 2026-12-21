import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { aRecurringExpense, HOME_CATEGORY_ID } from '../../recurring/testing/recurring-builders';
import { CategoryLimit } from '../domain/category-limit';
import { BudgetTestWorld } from '../testing/budget-test-world';
import { GetMonthBudgetUseCase } from './get-month-budget.use-case';

const MARKET = 'e3ac9f2b-6eb0-4b78-9d34-0fa1b2c3d4e5';
const LEISURE = 'f4bd0a3c-7fc1-4c89-8e45-1ab2c3d4e5f6';
const december = YearMonth.parse('2026-12');

describe('GetMonthBudgetUseCase', () => {
  let world: BudgetTestWorld;
  let getMonthBudget: GetMonthBudgetUseCase;

  beforeEach(async () => {
    world = new BudgetTestWorld();
    await world.addCategory(MARKET, 'Mercado');
    await world.addCategory(LEISURE, 'Lazer');
    await world.addCategory(HOME_CATEGORY_ID, 'Moradia');
    getMonthBudget = new GetMonthBudgetUseCase(
      world.listCategories,
      world.limits,
      world.spendingCollector,
    );
  });

  async function setLimit(categoryId: string, effectiveFrom: string, cents: number) {
    await world.limits.save(
      CategoryLimit.create({
        categoryId,
        effectiveFrom: YearMonth.parse(effectiveFrom),
        amount: Money.fromCents(cents),
      }),
    );
  }

  const rowOf = (budget: Awaited<ReturnType<GetMonthBudgetUseCase['execute']>>, id: string) =>
    [...budget.limited, ...budget.unlimited].find((row) => row.category.id === id);

  it('counts the purchases of the month against the limit in force', async () => {
    await setLimit(MARKET, '2026-09', 100000);
    await setLimit(MARKET, '2027-01', 150000);
    await world.addPurchases([
      { pluggyTransactionId: 'carrefour', amountCents: 85000, categoryId: MARKET },
      {
        pluggyTransactionId: 'november',
        amountCents: 99999,
        categoryId: MARKET,
        occurredOn: '2026-11-30',
      },
    ]);

    const budget = await getMonthBudget.execute(december);

    expect(rowOf(budget, MARKET)).toMatchObject({ status: 'near_limit' });
    expect(rowOf(budget, MARKET)?.limit?.cents).toBe(100000);
    expect(rowOf(budget, MARKET)?.spent.cents).toBe(85000);
  });

  it('counts the recurring entries of the month in their category', async () => {
    await world.expenses.save(aRecurringExpense());

    const budget = await getMonthBudget.execute(december);

    expect(rowOf(budget, HOME_CATEGORY_ID)?.spent.cents).toBe(180000);
    expect(budget.spent.cents).toBe(180000);
  });

  it('does not count twice the purchase that paid a bill', async () => {
    await world.expenses.save(aRecurringExpense());
    const imported = await world.addPurchases([
      { pluggyTransactionId: 'rent-pix', amountCents: 180000, categoryId: HOME_CATEGORY_ID },
    ]);
    await getMonthBudget.execute(december);
    const [entry] = await world.entries.findByMonth(december);
    entry!.settleAsExpected();
    entry!.linkPayment(imported.get('rent-pix')!.id);
    await world.entries.save(entry!);

    const budget = await getMonthBudget.execute(december);

    expect(rowOf(budget, HOME_CATEGORY_ID)?.spent.cents).toBe(180000);
  });

  it('leaves an ignored purchase out of the spending', async () => {
    const imported = await world.addPurchases([
      { pluggyTransactionId: 'ifood', amountCents: 6490, categoryId: LEISURE },
      { pluggyTransactionId: 'transfer', amountCents: 342000, categoryId: LEISURE },
    ]);
    const transfer = imported.get('transfer')!;
    transfer.ignore();
    await world.transactions.saveMany([transfer]);

    const budget = await getMonthBudget.execute(december);

    expect(budget.spent.cents).toBe(6490);
  });

  it('keeps purchases without a category apart, inside the total spent', async () => {
    await setLimit(LEISURE, '2026-12', 40000);
    await world.addPurchases([
      { pluggyTransactionId: 'ifood', amountCents: 6490 },
      { pluggyTransactionId: 'cinema', amountCents: 8000, categoryId: LEISURE },
    ]);

    const budget = await getMonthBudget.execute(december);

    expect(budget.uncategorized.cents).toBe(6490);
    expect(budget.planned.cents).toBe(40000);
    expect(budget.spent.cents).toBe(14490);
    expect(budget.free.cents).toBe(40000 - 14490);
  });

  it('projects the recurring entries of a future month, without purchases', async () => {
    await world.expenses.save(aRecurringExpense());

    const budget = await getMonthBudget.execute(YearMonth.parse('2027-02'));

    expect(rowOf(budget, HOME_CATEGORY_ID)?.spent.cents).toBe(180000);
    expect(await world.entries.findByMonth(YearMonth.parse('2027-02'))).toEqual([]);
  });
});
