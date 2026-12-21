import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { Money } from '../../../../shared/domain/money';
import { GetMonthBudgetUseCase } from '../../../budget/application/get-month-budget.use-case';
import { CategoryLimit } from '../../../budget/domain/category-limit';
import { BudgetTestWorld } from '../../../budget/testing/budget-test-world';
import { GetTodaySummaryUseCase } from '../../../summary/application/get-today-summary.use-case';
import { ListMonthTransactionsUseCase } from '../../../transactions/application/list-month-transactions.use-case';
import { SummaryMonthLimitsReader } from './summary-month-limits.reader';

const MARKET = 'e3ac9f2b-6eb0-4b78-9d34-0fa1b2c3d4e5';

describe('SummaryMonthLimitsReader', () => {
  let world: BudgetTestWorld;
  let reader: SummaryMonthLimitsReader;

  beforeEach(async () => {
    world = new BudgetTestWorld();
    await world.addCategory(MARKET, 'Mercado');
    reader = new SummaryMonthLimitsReader(
      new GetTodaySummaryUseCase(
        world.clock,
        new ListMonthTransactionsUseCase(world.transactions, world.accounts, world.listCategories),
        new GetMonthBudgetUseCase(world.listCategories, world.limits, world.spendingCollector),
      ),
    );
  });

  it('gives the month spending and what each limited category can still spend', async () => {
    await world.limits.save(
      CategoryLimit.create({
        categoryId: MARKET,
        effectiveFrom: YearMonth.parse('2026-12'),
        amount: Money.fromCents(100000),
      }),
    );
    await world.addPurchases([
      {
        pluggyTransactionId: 'market',
        merchantName: 'Mercado Dia',
        amountCents: 85000,
        occurredOn: '2026-12-10',
        categoryId: MARKET,
      },
      {
        pluggyTransactionId: 'ifood',
        merchantName: 'iFood',
        amountCents: 5000,
        occurredOn: '2026-12-11',
      },
    ]);

    expect(await reader.currentMonth()).toEqual({
      today: CalendarDate.parse('2026-12-19'),
      month: {
        month: YearMonth.parse('2026-12'),
        spent: Money.fromCents(90000),
        limits: [
          {
            categoryName: 'Mercado',
            limit: Money.fromCents(100000),
            spent: Money.fromCents(85000),
            status: 'near_limit',
            available: Money.fromCents(15000),
            perWeek: Money.fromCents(8076),
            perDay: Money.fromCents(1153),
          },
        ],
      },
    });
  });
});
