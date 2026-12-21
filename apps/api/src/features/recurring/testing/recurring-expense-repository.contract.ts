import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { RecurringExpenseReader } from '../application/ports/recurring-expense.reader';
import { RecurringExpenseWriter } from '../application/ports/recurring-expense.writer';
import { DueDay } from '../domain/due-day';
import { RecurringName } from '../domain/recurring-name';
import { aRecurringExpense, anEstimatedExpense, ENERGY_ID, RENT_ID } from './recurring-builders';

export type RecurringExpenseRepository = RecurringExpenseReader & RecurringExpenseWriter;

/** The card the repository under test must already know. */
export const CARD_ID = 'd29b8e1a-5daf-4a67-8c23-9eafb0c1d2e9';

const CURRENT_MONTH = YearMonth.parse('2026-12');

export function describeRecurringExpenseRepositoryContract(
  createRepository: () => Promise<RecurringExpenseRepository>,
): void {
  let repository: RecurringExpenseRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('answers an empty list and null when empty', async () => {
    expect(await repository.findAll()).toEqual([]);
    expect(await repository.findById(RENT_ID)).toBeNull();
  });

  it('finds a saved expense with its whole registration', async () => {
    await repository.save(aRecurringExpense({ endMonth: '2027-06' }));

    const found = await repository.findById(RENT_ID);

    expect(found?.name.value).toBe('Aluguel');
    expect(found?.kind).toBe('fixed');
    expect(found?.dueDay.value).toBe(5);
    expect(found?.startMonth.toString()).toBe('2026-03');
    expect(found?.endMonth?.toString()).toBe('2027-06');
    expect(found?.initialAmount.cents).toBe(180000);
  });

  it('keeps every value version, oldest first', async () => {
    const rent = aRecurringExpense();
    await repository.save(rent);

    rent.adjustValue(Money.fromCents(195000), YearMonth.parse('2027-03'), CURRENT_MONTH);
    await repository.save(rent);

    const found = await repository.findById(RENT_ID);
    expect(
      found?.valueVersions.map((version) => [
        version.effectiveFrom.toString(),
        version.amount.cents,
      ]),
    ).toEqual([
      ['2026-03', 180000],
      ['2027-03', 195000],
    ]);
  });

  it('updates the registration saved again', async () => {
    const rent = aRecurringExpense();
    await repository.save(rent);

    rent.rename(RecurringName.create('Aluguel apto'));
    rent.changeDueDay(DueDay.create(10));
    rent.end(CURRENT_MONTH);
    await repository.save(rent);

    const found = await repository.findById(RENT_ID);
    expect(found?.name.value).toBe('Aluguel apto');
    expect(found?.dueDay.value).toBe(10);
    expect(found?.endMonth?.toString()).toBe('2026-12');
  });

  it('keeps the card that is charged and the merchant that charges it', async () => {
    const rent = aRecurringExpense();
    rent.chargeToCard(CARD_ID);
    rent.learnChargeMerchant('Netflix.com');
    await repository.save(rent);

    const found = await repository.findById(RENT_ID);
    expect(found?.cardCharge).toEqual({ accountId: CARD_ID, merchantName: 'Netflix.com' });

    found?.stopChargingToCard();
    await repository.save(found!);
    expect((await repository.findById(RENT_ID))?.cardCharge).toBeNull();
  });

  it('does not change the stored expense until it is saved', async () => {
    await repository.save(aRecurringExpense());

    const found = await repository.findById(RENT_ID);
    found?.rename(RecurringName.create('Outro'));

    expect((await repository.findById(RENT_ID))?.name.value).toBe('Aluguel');
  });

  it('deletes an expense and keeps the others', async () => {
    await repository.save(aRecurringExpense());
    await repository.save(anEstimatedExpense());

    await repository.deleteWithOpenEntries(RENT_ID);

    expect(await repository.findById(RENT_ID)).toBeNull();
    expect(await repository.findById(ENERGY_ID)).not.toBeNull();
  });

  it('lists every expense', async () => {
    await repository.save(aRecurringExpense());
    await repository.save(anEstimatedExpense());

    const all = await repository.findAll();

    expect(all.map((expense) => expense.id).sort()).toEqual([RENT_ID, ENERGY_ID].sort());
  });
}
