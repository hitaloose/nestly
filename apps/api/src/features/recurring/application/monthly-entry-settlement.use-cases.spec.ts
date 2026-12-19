import {
  FixedEntryAmountNotAllowedError,
  MissingActualAmountError,
  MonthlyEntryNotFoundError,
} from '../domain/recurring-errors';
import {
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  ENERGY_ID,
} from '../testing/recurring-builders';
import { RecurringTestWorld } from '../testing/recurring-test-world';
import { ReopenMonthlyEntryUseCase } from './reopen-monthly-entry.use-case';
import { SettleMonthlyEntryUseCase } from './settle-monthly-entry.use-case';

const RENT_ENTRY = 'rent-december';
const ENERGY_ENTRY = 'energy-december';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('monthly entry settlement', () => {
  let world: RecurringTestWorld;
  let settle: SettleMonthlyEntryUseCase;
  let reopen: ReopenMonthlyEntryUseCase;

  beforeEach(async () => {
    world = new RecurringTestWorld();
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());
    await world.entries.save(aMonthlyEntry({ id: RENT_ENTRY, expectedCents: 180000 }));
    await world.entries.save(
      aMonthlyEntry({ id: ENERGY_ENTRY, recurringExpenseId: ENERGY_ID, expectedCents: 23000 }),
    );
    settle = new SettleMonthlyEntryUseCase(world.entries, world.entries, world.expenses);
    reopen = new ReopenMonthlyEntryUseCase(world.entries, world.entries);
  });

  const stored = (id: string) => world.entries.findById(id);

  it('marks a fixed entry as paid with its expected amount', async () => {
    await settle.execute({ id: RENT_ENTRY, actualCents: null });

    expect((await stored(RENT_ENTRY))?.actual?.cents).toBe(180000);
  });

  it('refuses an amount for a fixed entry', async () => {
    await expect(settle.execute({ id: RENT_ENTRY, actualCents: 190000 })).rejects.toThrow(
      FixedEntryAmountNotAllowedError,
    );
  });

  it('settles an estimated entry with the actual amount and lets it change later', async () => {
    await settle.execute({ id: ENERGY_ENTRY, actualCents: 25130 });
    await settle.execute({ id: ENERGY_ENTRY, actualCents: 24000 });

    const entry = await stored(ENERGY_ENTRY);
    expect(entry?.actual?.cents).toBe(24000);
    expect(entry?.expected.cents).toBe(23000);
  });

  it('requires the actual amount for an estimated entry', async () => {
    await expect(settle.execute({ id: ENERGY_ENTRY, actualCents: null })).rejects.toThrow(
      MissingActualAmountError,
    );
  });

  it('reopens a settled entry', async () => {
    await settle.execute({ id: ENERGY_ENTRY, actualCents: 25130 });

    await reopen.execute(ENERGY_ENTRY);

    expect((await stored(ENERGY_ENTRY))?.status).toBe('open');
  });

  it('answers not found for an unknown entry', async () => {
    await expect(settle.execute({ id: UNKNOWN_ID, actualCents: null })).rejects.toThrow(
      MonthlyEntryNotFoundError,
    );
    await expect(reopen.execute(UNKNOWN_ID)).rejects.toThrow(MonthlyEntryNotFoundError);
  });
});
