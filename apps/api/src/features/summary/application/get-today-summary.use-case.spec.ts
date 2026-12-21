import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CategoryLimit } from '../../budget/domain/category-limit';
import { GetMonthBudgetUseCase } from '../../budget/application/get-month-budget.use-case';
import { BudgetTestWorld } from '../../budget/testing/budget-test-world';
import { ListMonthTransactionsUseCase } from '../../transactions/application/list-month-transactions.use-case';
import { GetTodaySummaryUseCase } from './get-today-summary.use-case';

const MARKET = 'e3ac9f2b-6eb0-4b78-9d34-0fa1b2c3d4e5';
const LEISURE = 'f4bd0a3c-7fc1-4c89-8e45-1ab2c3d4e5f6';

describe('GetTodaySummaryUseCase', () => {
  let world: BudgetTestWorld;
  let getTodaySummary: GetTodaySummaryUseCase;

  beforeEach(async () => {
    world = new BudgetTestWorld();
    await world.addCategory(MARKET, 'Mercado');
    await world.addCategory(LEISURE, 'Lazer');
    getTodaySummary = new GetTodaySummaryUseCase(
      world.clock,
      new ListMonthTransactionsUseCase(world.transactions, world.accounts, world.listCategories),
      new GetMonthBudgetUseCase(world.listCategories, world.limits, world.spendingCollector),
    );
  });

  async function setLimit(categoryId: string, cents: number) {
    await world.limits.save(
      CategoryLimit.create({
        categoryId,
        effectiveFrom: YearMonth.parse('2026-12'),
        amount: Money.fromCents(cents),
      }),
    );
  }

  const namesOf = (day: { items: { transaction: { displayName: string } }[] }) =>
    day.items.map((item) => item.transaction.displayName);

  it('sums the purchases of today and of yesterday, refunds subtracting', async () => {
    await world.addPurchases([
      {
        pluggyTransactionId: 'ifood',
        merchantName: 'iFood',
        amountCents: 6490,
        occurredOn: '2026-12-19',
      },
      {
        pluggyTransactionId: 'shell',
        merchantName: 'Posto Shell',
        amountCents: 10000,
        occurredOn: '2026-12-19',
      },
      {
        pluggyTransactionId: 'refund',
        merchantName: 'Amazon',
        amountCents: -2000,
        occurredOn: '2026-12-19',
      },
      {
        pluggyTransactionId: 'uber',
        merchantName: 'Uber',
        amountCents: 2350,
        occurredOn: '2026-12-18',
      },
      {
        pluggyTransactionId: 'older',
        merchantName: 'Carrefour',
        amountCents: 99999,
        occurredOn: '2026-12-17',
      },
    ]);

    const summary = await getTodaySummary.execute();

    expect(summary.today.date.value).toBe('2026-12-19');
    expect(summary.today.total.cents).toBe(6490 + 10000 - 2000);
    expect(namesOf(summary.today).sort()).toEqual(['Amazon', 'Posto Shell', 'iFood']);
    expect(summary.yesterday.date.value).toBe('2026-12-18');
    expect(summary.yesterday.total.cents).toBe(2350);
    expect(namesOf(summary.yesterday)).toEqual(['Uber']);
  });

  it('finds yesterday in the previous month on the first day of a month', async () => {
    world.clock.setNow(new Date('2026-12-01T12:00:00.000Z'));
    await world.addPurchases([
      {
        pluggyTransactionId: 'uber',
        merchantName: 'Uber',
        amountCents: 2350,
        occurredOn: '2026-11-30',
      },
    ]);

    const summary = await getTodaySummary.execute();

    expect(summary.yesterday.date.value).toBe('2026-11-30');
    expect(namesOf(summary.yesterday)).toEqual(['Uber']);
    expect(summary.month.month.toString()).toBe('2026-12');
    expect(summary.month.spent.cents).toBe(0);
  });

  it('shows the month as the budget does, with the days left after today', async () => {
    await setLimit(MARKET, 120000);
    await world.addPurchases([
      {
        pluggyTransactionId: 'carrefour',
        amountCents: 50000,
        occurredOn: '2026-12-03',
        categoryId: MARKET,
      },
      { pluggyTransactionId: 'ifood', amountCents: 6490, occurredOn: '2026-12-19' },
    ]);

    const { month } = await getTodaySummary.execute();

    expect(month.month.toString()).toBe('2026-12');
    expect(month.planned.cents).toBe(120000);
    expect(month.spent.cents).toBe(56490);
    expect(month.free.cents).toBe(120000 - 56490);
    expect(month.daysLeft).toBe(12);
  });

  it('lists every category with a limit, the ones over it first, with what is left', async () => {
    await setLimit(MARKET, 100000);
    await setLimit(LEISURE, 40000);
    await world.addPurchases([
      {
        pluggyTransactionId: 'carrefour',
        amountCents: 35000,
        occurredOn: '2026-12-03',
        categoryId: MARKET,
      },
      {
        pluggyTransactionId: 'cinema',
        amountCents: 43200,
        occurredOn: '2026-12-10',
        categoryId: LEISURE,
      },
    ]);

    const { limits } = await getTodaySummary.execute();

    expect(limits.map(({ row }) => [row.category.name.value, row.status])).toEqual([
      ['Lazer', 'over_limit'],
      ['Mercado', 'normal'],
    ]);
    // 13 days to spend: from the 19th to the 31st.
    const market = limits[1]!.allowance;
    expect(market.available.cents).toBe(65000);
    expect(market.perDay.cents).toBe(5000);
    expect(market.perWeek.cents).toBe(35000);
  });
});
