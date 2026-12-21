import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import {
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  ENERGY_ID,
  RENT_ID,
} from '../testing/recurring-builders';
import { NUBANK_CARD_ID, RecurringTestWorld } from '../testing/recurring-test-world';
import { ListRecurringExpensesUseCase } from './list-recurring-expenses.use-case';
import { RecurringOverviewBuilder } from './recurring-overview-builder';

describe('ListRecurringExpensesUseCase', () => {
  let world: RecurringTestWorld;
  let listExpenses: ListRecurringExpensesUseCase;

  beforeEach(async () => {
    world = new RecurringTestWorld();
    await world.addDefaultCategories();
    listExpenses = new ListRecurringExpensesUseCase(
      world.expenses,
      world.listCategories,
      new RecurringOverviewBuilder(world.entries, world.clock, world.cards),
    );
  });

  it('lists the expenses in alphabetical order with their category', async () => {
    await world.expenses.save(anEstimatedExpense({ name: 'Água', id: 'water' }));
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());

    const overviews = await listExpenses.execute();

    expect(overviews.map((overview) => overview.expense.name.value)).toEqual([
      'Água',
      'Aluguel',
      'Energia',
    ]);
    expect(overviews[0]?.category.name.value).toBe('Moradia');
  });

  it('brings the card an expense is charged to, and none for the others', async () => {
    world.addNubankCard();
    const netflix = aRecurringExpense({ id: 'netflix', name: 'Netflix' });
    netflix.chargeToCard(NUBANK_CARD_ID);
    await world.expenses.save(netflix);
    await world.expenses.save(aRecurringExpense());

    const overviews = await listExpenses.execute();

    expect(overviews.map((overview) => overview.card?.institution)).toEqual([undefined, 'Nubank']);
  });

  it('shows the value in force this month for a fixed expense', async () => {
    const rent = aRecurringExpense();
    rent.adjustValue(
      Money.fromCents(195000),
      YearMonth.parse('2027-03'),
      YearMonth.parse('2026-12'),
    );
    await world.expenses.save(rent);

    const [overview] = await listExpenses.execute();

    expect(overview?.currentAmount.cents).toBe(180000);
  });

  it('shows the average and the latest 3 settled months of an estimated expense', async () => {
    await world.expenses.save(anEstimatedExpense());
    const settled = [
      ['2026-08', 20000],
      ['2026-09', 22600],
      ['2026-10', 21400],
      ['2026-11', 25100],
    ] as const;
    for (const [entryMonth, actualCents] of settled) {
      await world.entries.save(
        aMonthlyEntry({
          id: entryMonth,
          recurringExpenseId: ENERGY_ID,
          month: entryMonth,
          actualCents,
        }),
      );
    }
    await world.entries.save(aMonthlyEntry({ id: 'open', recurringExpenseId: ENERGY_ID }));

    const [overview] = await listExpenses.execute();

    expect(overview?.currentAmount.cents).toBe(22275);
    expect(overview?.recentSettlements.map((entry) => entry.month.toString())).toEqual([
      '2026-09',
      '2026-10',
      '2026-11',
    ]);
  });

  it('does not mix the entries of different expenses', async () => {
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());
    await world.entries.save(
      aMonthlyEntry({
        id: 'rent',
        recurringExpenseId: RENT_ID,
        month: '2026-11',
        actualCents: 180000,
      }),
    );

    const overviews = await listExpenses.execute();

    const energy = overviews.find((overview) => overview.expense.id === ENERGY_ID);
    expect(energy?.recentSettlements).toEqual([]);
    expect(energy?.currentAmount.cents).toBe(23000);
  });
});
