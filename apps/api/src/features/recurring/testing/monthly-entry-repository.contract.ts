import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { MonthlyEntryReader } from '../application/ports/monthly-entry.reader';
import { MonthlyEntryWriter } from '../application/ports/monthly-entry.writer';
import { aMonthlyEntry, ENERGY_ID, RENT_ID } from './recurring-builders';

export type MonthlyEntryRepository = MonthlyEntryReader & MonthlyEntryWriter;

const DECEMBER_RENT = '7c3b2e5a-9d4f-4a01-8c8d-3e4f5a6b7c83';
const NOVEMBER_RENT = '8d4c3f6b-0e5a-4b12-9d9e-4f5a6b7c8d94';
const DECEMBER_ENERGY = '9e5d4a7c-1f6b-4c23-8eaf-5a6b7c8d9ea5';
const DUPLICATE_DECEMBER_RENT = 'af6e5b8d-2a7c-4d34-9fb0-6b7c8d9eafb6';

/** Purchases the repository under test must already know, since an entry points at them. */
export const RENT_PIX_ID = 'b07f6c9e-3b8d-4e45-8a01-7c8d9eafb0c7';
export const ENERGY_BOLETO_ID = 'c18a7d0f-4c9e-4f56-9b12-8d9eafb0c1d8';

export function describeMonthlyEntryRepositoryContract(
  createRepository: () => Promise<MonthlyEntryRepository>,
): void {
  let repository: MonthlyEntryRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('answers null for an unknown id', async () => {
    expect(await repository.findById(DECEMBER_RENT)).toBeNull();
  });

  it('finds a saved entry with its amounts', async () => {
    await repository.save(aMonthlyEntry({ id: DECEMBER_RENT, actualCents: 180000 }));

    const found = await repository.findById(DECEMBER_RENT);

    expect(found?.recurringExpenseId).toBe(RENT_ID);
    expect(found?.month.toString()).toBe('2026-12');
    expect(found?.expected.cents).toBe(180000);
    expect(found?.actual?.cents).toBe(180000);
    expect(found?.status).toBe('settled');
  });

  it('updates an entry saved again', async () => {
    const entry = aMonthlyEntry({ id: DECEMBER_RENT });
    await repository.save(entry);

    entry.settle(Money.fromCents(10230));
    await repository.save(entry);
    entry.reopen();

    expect((await repository.findById(DECEMBER_RENT))?.actual?.cents).toBe(10230);
  });

  it('finds the entries of a month', async () => {
    await repository.save(aMonthlyEntry({ id: DECEMBER_RENT }));
    await repository.save(aMonthlyEntry({ id: NOVEMBER_RENT, month: '2026-11' }));

    const found = await repository.findByMonth(YearMonth.parse('2026-12'));

    expect(found.map((entry) => entry.id)).toEqual([DECEMBER_RENT]);
  });

  it('finds the entries of some recurring expenses', async () => {
    await repository.save(aMonthlyEntry({ id: DECEMBER_RENT }));
    await repository.save(aMonthlyEntry({ id: NOVEMBER_RENT, month: '2026-11' }));
    await repository.save(aMonthlyEntry({ id: DECEMBER_ENERGY, recurringExpenseId: ENERGY_ID }));

    const found = await repository.findByRecurringExpenses([RENT_ID]);

    expect(found.map((entry) => entry.id).sort()).toEqual([DECEMBER_RENT, NOVEMBER_RENT].sort());
    expect(await repository.findByRecurringExpenses([])).toEqual([]);
  });

  it('inserts only the entries whose expense has none in that month', async () => {
    await repository.save(aMonthlyEntry({ id: DECEMBER_RENT, actualCents: 180000 }));

    await repository.insertMissing([
      aMonthlyEntry({ id: DUPLICATE_DECEMBER_RENT, expectedCents: 1 }),
      aMonthlyEntry({ id: DECEMBER_ENERGY, recurringExpenseId: ENERGY_ID }),
    ]);

    const found = await repository.findByMonth(YearMonth.parse('2026-12'));
    expect(found.map((entry) => entry.id).sort()).toEqual([DECEMBER_RENT, DECEMBER_ENERGY].sort());
    expect((await repository.findById(DECEMBER_RENT))?.actual?.cents).toBe(180000);
  });

  it('keeps the purchase that paid an entry', async () => {
    await repository.save(
      aMonthlyEntry({ id: DECEMBER_RENT, actualCents: 180000, paidByTransactionId: RENT_PIX_ID }),
    );

    expect((await repository.findById(DECEMBER_RENT))?.paidByTransactionId).toBe(RENT_PIX_ID);
  });

  it('keeps that the user took the purchase off an entry', async () => {
    await repository.save(aMonthlyEntry({ id: DECEMBER_RENT, autoLinkBlocked: true }));

    expect((await repository.findById(DECEMBER_RENT))?.autoLinkBlocked).toBe(true);
  });

  it('finds the entries paid by some purchases', async () => {
    await repository.save(
      aMonthlyEntry({ id: DECEMBER_RENT, actualCents: 180000, paidByTransactionId: RENT_PIX_ID }),
    );
    await repository.save(
      aMonthlyEntry({
        id: DECEMBER_ENERGY,
        recurringExpenseId: ENERGY_ID,
        actualCents: 23000,
        paidByTransactionId: ENERGY_BOLETO_ID,
      }),
    );
    await repository.save(aMonthlyEntry({ id: NOVEMBER_RENT, month: '2026-11' }));

    const found = await repository.findByPaidTransactionIds([RENT_PIX_ID]);

    expect(found.map((entry) => entry.id)).toEqual([DECEMBER_RENT]);
    expect(await repository.findByPaidTransactionIds([])).toEqual([]);
  });
}
