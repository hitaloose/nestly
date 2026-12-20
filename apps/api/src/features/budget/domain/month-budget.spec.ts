import { Money } from '../../../shared/domain/money';
import { BudgetCategory, buildMonthBudget, MonthBudget } from './month-budget';
import { SpendingItem } from './sum-spending-by-category';

interface TestCategory extends BudgetCategory {
  color: string;
}

function aCategory(id: string, name: string, isArchived = false): TestCategory {
  return { id, name: { value: name }, isArchived, color: '#2A5F96' };
}

const MARKET = aCategory('market', 'Mercado');
const LEISURE = aCategory('leisure', 'Lazer');
const HOME = aCategory('home', 'Moradia');
const HEALTH = aCategory('health', 'Saúde');
const PETS = aCategory('pets', 'Pets', true);

const cents = (value: number) => Money.fromCents(value);
const spending = (categoryId: string | null, value: number): SpendingItem => ({
  categoryId,
  amount: cents(value),
});

function budgetOf(
  limits: Record<string, number>,
  items: SpendingItem[],
  categories: TestCategory[] = [MARKET, LEISURE, HOME, HEALTH, PETS],
): MonthBudget<TestCategory> {
  return buildMonthBudget({
    categories,
    limits: new Map(Object.entries(limits).map(([id, value]) => [id, cents(value)])),
    spending: items,
  });
}

const idsOf = (rows: MonthBudget<TestCategory>['limited']) => rows.map((row) => row.category.id);

describe('buildMonthBudget', () => {
  it('sums the spending of each category against its limit', () => {
    const budget = budgetOf({ market: 120000 }, [
      spending('market', 90000),
      spending('market', 20400),
    ]);

    expect(budget.limited).toEqual([
      { category: MARKET, limit: cents(120000), spent: cents(110400), status: 'near_limit' },
    ]);
  });

  it('shows categories with a limit even without spending', () => {
    const budget = budgetOf({ market: 120000, leisure: 40000 }, []);

    expect(idsOf(budget.limited).sort()).toEqual(['leisure', 'market']);
    expect(budget.limited.every((row) => row.status === 'normal')).toBe(true);
  });

  it('orders the categories by spending, then by name', () => {
    const budget = budgetOf({ market: 120000, leisure: 40000, health: 30000 }, [
      spending('leisure', 43200),
      spending('market', 43200),
      spending('health', 50000),
    ]);

    expect(idsOf(budget.limited)).toEqual(['health', 'leisure', 'market']);
  });

  it('lists categories without a limit only when they had spending', () => {
    const budget = budgetOf({ market: 120000 }, [spending('home', 180000)]);

    expect(budget.unlimited).toEqual([
      { category: HOME, limit: null, spent: cents(180000), status: null },
    ]);
  });

  it('keeps purchases without a category apart', () => {
    const budget = budgetOf({}, [spending(null, 6490), spending(null, 1000)]);

    expect(budget.uncategorized.cents).toBe(7490);
  });

  it('plans the sum of the limits and spends everything in the month', () => {
    const budget = budgetOf({ market: 120000, leisure: 40000 }, [
      spending('market', 110400),
      spending('home', 180000),
      spending(null, 6490),
    ]);

    expect(budget.planned.cents).toBe(160000);
    expect(budget.spent.cents).toBe(296890);
    expect(budget.free.cents).toBe(160000 - 296890);
  });

  it('subtracts refunds from the spending', () => {
    const budget = budgetOf({ market: 120000 }, [
      spending('market', 30000),
      spending('market', -5000),
    ]);

    expect(budget.limited[0]?.spent.cents).toBe(25000);
  });

  it('shows an archived category only in a month it had spending, with its limit', () => {
    const quiet = budgetOf({ pets: 25000 }, []);
    const busy = budgetOf({ pets: 25000 }, [spending('pets', 9000)]);

    expect(idsOf(quiet.limited)).toEqual([]);
    expect(quiet.planned.cents).toBe(0);
    expect(busy.limited).toEqual([
      { category: PETS, limit: cents(25000), spent: cents(9000), status: 'normal' },
    ]);
    expect(busy.planned.cents).toBe(25000);
  });
});
