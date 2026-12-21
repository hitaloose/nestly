import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import {
  aCardSubscription,
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  ENERGY_ID,
  RENT_ID,
} from '../testing/recurring-builders';
import { aPaymentPurchase } from '../testing/in-memory-payment-purchase.reader';
import { RecurringTestWorld } from '../testing/recurring-test-world';
import { AdjustRecurringValueUseCase } from './adjust-recurring-value.use-case';
import { CardContextLoader } from './card-context-loader';
import { ListMonthlyEntriesUseCase, MonthBills } from './list-monthly-entries.use-case';
import { MonthEntriesProvider } from './month-entries-provider';
import { MonthlyEntryFactory } from './monthly-entry-factory';
import { MonthlyBillAssembler } from './monthly-bill-assembler';
import { MonthlyEntryGenerator } from './monthly-entry-generator';

const month = (value: string) => YearMonth.parse(value);

describe('ListMonthlyEntriesUseCase', () => {
  let world: RecurringTestWorld;
  let listMonth: ListMonthlyEntriesUseCase;

  beforeEach(async () => {
    world = new RecurringTestWorld();
    await world.addDefaultCategories();
    const factory = new MonthlyEntryFactory(world.entries);
    const generator = new MonthlyEntryGenerator(world.entries, world.entries, factory);
    listMonth = new ListMonthlyEntriesUseCase(
      world.expenses,
      new MonthEntriesProvider(generator, factory, world.clock),
      new MonthlyBillAssembler(
        world.listCategories,
        world.purchases,
        new CardContextLoader(world.cards, world.clock),
      ),
    );
  });

  const namesOf = (bills: MonthBills) => bills.bills.map((bill) => bill.expense.name.value);

  it('generates the missing entries of the current month as open, copying the value', async () => {
    await world.expenses.save(aRecurringExpense());

    const december = await listMonth.execute(month('2026-12'));

    expect(december.bills).toHaveLength(1);
    expect(december.bills[0]?.entry.expected.cents).toBe(180000);
    expect(december.bills[0]?.entry.status).toBe('open');
    expect(december.bills[0]?.projected).toBe(false);
    expect(await world.entries.findByMonth(month('2026-12'))).toHaveLength(1);
  });

  it('does not generate the same entry twice', async () => {
    await world.expenses.save(aRecurringExpense());

    await listMonth.execute(month('2026-12'));
    await listMonth.execute(month('2026-12'));

    expect(await world.entries.findByMonth(month('2026-12'))).toHaveLength(1);
  });

  it('keeps past monthly entries unchanged when the rent is adjusted', async () => {
    await world.expenses.save(aRecurringExpense());
    await listMonth.execute(month('2026-12'));
    const adjust = new AdjustRecurringValueUseCase(world.expenses, world.expenses, world.clock);

    await adjust.execute({ id: RENT_ID, amountCents: 195000, effectiveFrom: '2027-01' });

    const december = await listMonth.execute(month('2026-12'));
    const january = await listMonth.execute(month('2027-01'));
    expect(december.bills[0]?.entry.expected.cents).toBe(180000);
    expect(january.bills[0]?.entry.expected.cents).toBe(195000);
  });

  it('projects future months without storing them', async () => {
    await world.expenses.save(aRecurringExpense());

    const february = await listMonth.execute(month('2027-02'));

    expect(february.bills[0]?.projected).toBe(true);
    expect(february.bills[0]?.entry.expected.cents).toBe(180000);
    expect(february.openCount).toBe(0);
    expect(await world.entries.findByMonth(month('2027-02'))).toEqual([]);
  });

  it('leaves out expenses that are not active in the month', async () => {
    await world.expenses.save(aRecurringExpense({ startMonth: '2027-01' }));
    await world.expenses.save(anEstimatedExpense({ endMonth: '2026-11' }));

    const december = await listMonth.execute(month('2026-12'));

    expect(december.bills).toEqual([]);
  });

  it('expects the average of earlier settled months for an estimated expense', async () => {
    await world.expenses.save(anEstimatedExpense());
    await world.entries.save(
      aMonthlyEntry({
        id: 'oct',
        recurringExpenseId: ENERGY_ID,
        month: '2026-10',
        actualCents: 21400,
      }),
    );
    await world.entries.save(
      aMonthlyEntry({
        id: 'nov',
        recurringExpenseId: ENERGY_ID,
        month: '2026-11',
        actualCents: 25100,
      }),
    );

    const december = await listMonth.execute(month('2026-12'));

    expect(december.bills[0]?.entry.expected.cents).toBe(23250);
  });

  it('sums actual amounts of settled entries and expected amounts of open ones', async () => {
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());
    await world.entries.save(
      aMonthlyEntry({
        id: 'water',
        recurringExpenseId: ENERGY_ID,
        expectedCents: 23000,
        actualCents: 10230,
      }),
    );

    const december = await listMonth.execute(month('2026-12'));

    expect(december.total.cents).toBe(180000 + 10230);
    expect(december.openCount).toBe(1);
  });

  it('orders the bills by due date, then by name', async () => {
    await world.expenses.save(anEstimatedExpense({ dueDay: 20 }));
    await world.expenses.save(aRecurringExpense({ dueDay: 5 }));
    await world.expenses.save(
      aRecurringExpense({
        id: 'internet',
        name: 'Internet',
        dueDay: 5,
        amountCents: Money.fromCents(15000).cents,
      }),
    );

    const december = await listMonth.execute(month('2026-12'));

    expect(namesOf(december)).toEqual(['Aluguel', 'Internet', 'Energia']);
    expect(december.bills[0]?.dueDate).toBe('2026-12-05');
  });

  it('brings the category of each bill, even when archived later', async () => {
    await world.expenses.save(aRecurringExpense());

    const december = await listMonth.execute(month('2026-12'));

    expect(december.bills[0]?.category.name.value).toBe('Moradia');
  });

  it('does not count a bill that only waits for its charge as one to settle', async () => {
    world.addNubankCard();
    await world.expenses.save(aCardSubscription({ dueDay: 20 }));
    await world.expenses.save(aRecurringExpense());

    const december = await listMonth.execute(month('2026-12'));

    expect(december.openCount).toBe(1);
    expect(december.bills.map((bill) => [bill.card?.institution, bill.awaitingCharge])).toEqual([
      [undefined, false],
      ['Nubank', true],
    ]);
  });

  it('waits for no charge in a projected month', async () => {
    world.addNubankCard();
    await world.expenses.save(aCardSubscription());

    const january = await listMonth.execute(month('2027-01'));

    expect(january.bills[0]?.awaitingCharge).toBe(false);
  });

  it('brings the purchase that paid a bill, and none for the others', async () => {
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());
    world.purchases.add(aPaymentPurchase({ id: 'rent-pix' }));
    await world.entries.save(
      aMonthlyEntry({ id: 'rent-december', actualCents: 180000, paidByTransactionId: 'rent-pix' }),
    );

    const december = await listMonth.execute(month('2026-12'));

    const paymentOf = (name: string) =>
      december.bills.find((bill) => bill.expense.name.value === name)?.payment;
    expect(paymentOf('Aluguel')?.displayName).toBe('Pix Imobiliária Lar');
    expect(paymentOf('Energia')).toBeNull();
  });
});
