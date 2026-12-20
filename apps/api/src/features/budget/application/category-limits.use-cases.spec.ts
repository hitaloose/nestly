import { InactiveCategoryError } from '../../categories/domain/category-errors';
import { InvalidLimitAmountError } from '../domain/budget-errors';
import { BudgetTestWorld } from '../testing/budget-test-world';
import { ListCurrentLimitsUseCase } from './list-current-limits.use-case';
import { SetCategoryLimitUseCase } from './set-category-limit.use-case';

const MARKET = 'e3ac9f2b-6eb0-4b78-9d34-0fa1b2c3d4e5';
const PETS = 'f4bd0a3c-7fc1-4c89-8e45-1ab2c3d4e5f6';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('category limits', () => {
  let world: BudgetTestWorld;
  let setLimit: SetCategoryLimitUseCase;
  let listCurrentLimits: ListCurrentLimitsUseCase;

  beforeEach(async () => {
    world = new BudgetTestWorld();
    await world.addCategory(MARKET, 'Mercado');
    await world.archiveCategory(await world.addCategory(PETS, 'Pets'));
    setLimit = new SetCategoryLimitUseCase(world.getActiveCategory, world.limits, world.clock);
    listCurrentLimits = new ListCurrentLimitsUseCase(world.limits, world.clock);
  });

  it('sets a limit from the current month on', async () => {
    await setLimit.execute({ categoryId: MARKET, amountCents: 120000 });

    const [limit] = await world.limits.findAll();
    expect(limit?.effectiveFrom.toString()).toBe('2026-12');
    expect(limit?.amount?.cents).toBe(120000);
  });

  it('replaces the limit set earlier in the same month', async () => {
    await setLimit.execute({ categoryId: MARKET, amountCents: 120000 });
    await setLimit.execute({ categoryId: MARKET, amountCents: 150000 });

    expect((await world.limits.findAll()).map((limit) => limit.amount?.cents)).toEqual([150000]);
  });

  it('keeps the limit of past months when it changes', async () => {
    await setLimit.execute({ categoryId: MARKET, amountCents: 100000 });
    world.clock.setNow(new Date('2027-01-10T12:00:00.000Z'));

    await setLimit.execute({ categoryId: MARKET, amountCents: 120000 });

    expect(
      (await world.limits.findAll()).map((limit) => limit.effectiveFrom.toString()).sort(),
    ).toEqual(['2026-12', '2027-01']);
  });

  it('removes the limit from the current month on', async () => {
    await setLimit.execute({ categoryId: MARKET, amountCents: 120000 });
    world.clock.setNow(new Date('2027-01-10T12:00:00.000Z'));

    await setLimit.execute({ categoryId: MARKET, amountCents: null });

    expect(await listCurrentLimits.execute()).toEqual([]);
  });

  it('lists the limits in force this month', async () => {
    await setLimit.execute({ categoryId: MARKET, amountCents: 120000 });

    const limits = await listCurrentLimits.execute();

    expect(limits.map(({ categoryId, amount }) => [categoryId, amount.cents])).toEqual([
      [MARKET, 120000],
    ]);
  });

  it('refuses an archived or unknown category and a negative amount', async () => {
    await expect(setLimit.execute({ categoryId: PETS, amountCents: 25000 })).rejects.toThrow(
      InactiveCategoryError,
    );
    await expect(setLimit.execute({ categoryId: UNKNOWN_ID, amountCents: 25000 })).rejects.toThrow(
      InactiveCategoryError,
    );
    await expect(setLimit.execute({ categoryId: MARKET, amountCents: -1 })).rejects.toThrow(
      InvalidLimitAmountError,
    );
  });
});
