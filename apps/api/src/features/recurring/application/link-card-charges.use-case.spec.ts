import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { aCardCharge } from '../testing/in-memory-payment-purchase.reader';
import { aCardSubscription, aRecurringExpense, RENT_ID } from '../testing/recurring-builders';
import { RecurringTestWorld } from '../testing/recurring-test-world';
import { UnlinkEntryPaymentUseCase } from './unlink-entry-payment.use-case';

describe('LinkCardChargesUseCase', () => {
  let world: RecurringTestWorld;

  beforeEach(() => {
    world = new RecurringTestWorld();
  });

  const linkCharges = () => world.linkCardCharges.execute();
  const entryOf = async (month: string) =>
    (await world.entries.findByMonth(YearMonth.parse(month)))[0];

  it('pays the bill of the month with the charge, for the amount charged', async () => {
    await world.expenses.save(aCardSubscription());
    world.purchases.add(aCardCharge({ amount: Money.fromCents(4990) }));

    await linkCharges();

    const entry = await entryOf('2026-12');
    expect(entry?.paidByTransactionId).toBe('netflix-dec');
    expect(entry?.actual?.cents).toBe(4990);
    expect(entry?.expected.cents).toBe(4490);
  });

  it('pays the earlier months the sync still reads', async () => {
    await world.expenses.save(aCardSubscription({ startMonth: '2026-10' }));
    world.purchases.add(aCardCharge({ id: 'oct', occurredOn: '2026-10-10' }));
    world.purchases.add(aCardCharge({ id: 'nov', occurredOn: '2026-11-10' }));

    await linkCharges();

    expect((await entryOf('2026-10'))?.paidByTransactionId).toBe('oct');
    expect((await entryOf('2026-11'))?.paidByTransactionId).toBe('nov');
  });

  it('finds a charge made in the month before the bill', async () => {
    await world.expenses.save(aCardSubscription({ dueDay: 1 }));
    world.purchases.add(aCardCharge({ occurredOn: '2026-11-30' }));

    await linkCharges();

    expect((await entryOf('2026-12'))?.paidByTransactionId).toBe('netflix-dec');
  });

  it('changes nothing when run again', async () => {
    await world.expenses.save(aCardSubscription());
    world.purchases.add(aCardCharge());
    await linkCharges();
    world.purchases.add(aCardCharge({ id: 'duplicate' }));

    await linkCharges();

    expect((await entryOf('2026-12'))?.paidByTransactionId).toBe('netflix-dec');
  });

  it('does not link a purchase that already pays another bill', async () => {
    await world.expenses.save(aCardSubscription());
    await world.expenses.save(aCardSubscription({ id: 'second-netflix' }));
    world.purchases.add(aCardCharge());
    await linkCharges();

    await linkCharges();

    const entries = await world.entries.findByMonth(YearMonth.parse('2026-12'));
    expect(entries.filter((entry) => entry.paidByTransactionId !== null)).toHaveLength(1);
  });

  it('respects the user who took the purchase off the bill', async () => {
    await world.expenses.save(aCardSubscription());
    world.purchases.add(aCardCharge());
    await linkCharges();
    const entry = await entryOf('2026-12');
    await new UnlinkEntryPaymentUseCase(world.entries, world.entries).execute(entry!.id);

    await linkCharges();

    expect((await entryOf('2026-12'))?.paidByTransactionId).toBeNull();
  });

  it('leaves the expenses without a card alone', async () => {
    await world.expenses.save(aRecurringExpense({ dueDay: 10, amountCents: 4490 }));
    world.purchases.add(aCardCharge());

    await linkCharges();

    expect(await world.entries.findByRecurringExpenses([RENT_ID])).toEqual([]);
  });
});
