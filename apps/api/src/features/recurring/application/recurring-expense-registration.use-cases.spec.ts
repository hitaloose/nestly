import { InactiveCategoryError } from '../../categories/domain/category-errors';
import {
  ChargePurchaseNotOnCardError,
  InvalidAdjustmentMonthError,
  InvalidDueDayError,
  PaymentPurchaseNotFoundError,
  RecurringCardNotFoundError,
  RecurringExpenseHasSettledEntriesError,
  RecurringExpenseNotFoundError,
  RecurringExpenseNotStartedError,
  ValueAdjustmentNotAllowedError,
} from '../domain/recurring-errors';
import {
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  HOME_CATEGORY_ID,
  RENT_ID,
  ENERGY_ID,
} from '../testing/recurring-builders';
import {
  ARCHIVED_CATEGORY_ID,
  NUBANK_CARD_ID,
  RecurringTestWorld,
  SUBSCRIPTIONS_CATEGORY_ID,
} from '../testing/recurring-test-world';
import { aPaymentPurchase } from '../testing/in-memory-payment-purchase.reader';
import { CardChargeAssigner } from './card-charge-assigner';
import { AdjustRecurringValueUseCase } from './adjust-recurring-value.use-case';
import { CreateRecurringExpenseUseCase } from './create-recurring-expense.use-case';
import { DeleteRecurringExpenseUseCase } from './delete-recurring-expense.use-case';
import { EndRecurringExpenseUseCase } from './end-recurring-expense.use-case';
import { RecurringRegistrationChanger } from './recurring-registration-changer';
import { UpdateRecurringExpenseUseCase } from './update-recurring-expense.use-case';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('recurring expense registration', () => {
  let world: RecurringTestWorld;

  beforeEach(async () => {
    world = new RecurringTestWorld();
    await world.addDefaultCategories();
  });

  describe('CreateRecurringExpenseUseCase', () => {
    const create = () =>
      new CreateRecurringExpenseUseCase(
        world.expenseSaver,
        world.getActiveCategory,
        new CardChargeAssigner(world.cards, world.purchases),
      );
    const rentInput = {
      name: ' Aluguel ',
      kind: 'fixed' as const,
      categoryId: HOME_CATEGORY_ID,
      dueDay: 5,
      startMonth: '2026-03',
      amountCents: 180000,
    };

    it('creates a recurring expense with its first value', async () => {
      const expense = await create().execute(rentInput);

      const stored = await world.expenses.findById(expense.id);
      expect(stored?.name.value).toBe('Aluguel');
      expect(stored?.kind).toBe('fixed');
      expect(stored?.endMonth).toBeNull();
      expect(stored?.valueVersionFor(stored.startMonth).amount.cents).toBe(180000);
    });

    it('keeps an optional end month', async () => {
      const expense = await create().execute({ ...rentInput, endMonth: '2027-06' });

      expect(expense.endMonth?.toString()).toBe('2027-06');
    });

    describe('charged to a card', () => {
      const netflixInput = { ...rentInput, name: 'Netflix', cardAccountId: NUBANK_CARD_ID };

      beforeEach(() => {
        world.addNubankCard();
        world.purchases.add(
          aPaymentPurchase({
            id: 'netflix',
            displayName: 'Netflix.com',
            accountId: NUBANK_CARD_ID,
          }),
        );
        world.purchases.add(aPaymentPurchase({ id: 'pix', accountId: 'nubank-checking' }));
      });

      it('remembers the card and the merchant of the chosen purchase', async () => {
        const expense = await create().execute({
          ...netflixInput,
          chargeTransactionId: 'netflix',
        });

        expect((await world.expenses.findById(expense.id))?.cardCharge).toEqual({
          accountId: NUBANK_CARD_ID,
          merchantName: 'Netflix.com',
        });
      });

      it('pays the month right away with a charge already made', async () => {
        await create().execute({ ...netflixInput, chargeTransactionId: 'netflix' });

        expect(await world.entries.findByPaidTransactionIds(['netflix'])).toHaveLength(1);
      });

      it('knows no merchant yet when no purchase was chosen', async () => {
        const expense = await create().execute(netflixInput);

        expect(expense.cardCharge).toEqual({ accountId: NUBANK_CARD_ID, merchantName: null });
      });

      it('rejects an unknown card', async () => {
        await expect(
          create().execute({ ...netflixInput, cardAccountId: UNKNOWN_ID }),
        ).rejects.toThrow(RecurringCardNotFoundError);
      });

      it('rejects a purchase that is unknown or was not made on the card', async () => {
        await expect(
          create().execute({ ...netflixInput, chargeTransactionId: UNKNOWN_ID }),
        ).rejects.toThrow(PaymentPurchaseNotFoundError);
        await expect(
          create().execute({ ...netflixInput, chargeTransactionId: 'pix' }),
        ).rejects.toThrow(ChargePurchaseNotOnCardError);
      });

      it('rejects a purchase without a card', async () => {
        await expect(
          create().execute({ ...rentInput, chargeTransactionId: 'netflix' }),
        ).rejects.toThrow(ChargePurchaseNotOnCardError);
      });
    });

    it('rejects an archived category', async () => {
      await expect(
        create().execute({ ...rentInput, categoryId: ARCHIVED_CATEGORY_ID }),
      ).rejects.toThrow(InactiveCategoryError);
    });

    it('rejects an invalid due day without saving anything', async () => {
      await expect(create().execute({ ...rentInput, dueDay: 32 })).rejects.toThrow(
        InvalidDueDayError,
      );
      expect(await world.expenses.findAll()).toEqual([]);
    });
  });

  describe('UpdateRecurringExpenseUseCase', () => {
    const update = () =>
      new UpdateRecurringExpenseUseCase(
        world.expenses,
        world.expenseSaver,
        new RecurringRegistrationChanger(
          world.getActiveCategory,
          new CardChargeAssigner(world.cards, world.purchases),
        ),
      );

    beforeEach(async () => {
      await world.expenses.save(aRecurringExpense());
    });

    it('changes only the given fields', async () => {
      await update().execute({ id: RENT_ID, name: 'Aluguel apto', dueDay: 10 });

      const stored = await world.expenses.findById(RENT_ID);
      expect(stored?.name.value).toBe('Aluguel apto');
      expect(stored?.dueDay.value).toBe(10);
      expect(stored?.categoryId).toBe(HOME_CATEGORY_ID);
    });

    it('moves the expense to another active category', async () => {
      await update().execute({ id: RENT_ID, categoryId: SUBSCRIPTIONS_CATEGORY_ID });

      expect((await world.expenses.findById(RENT_ID))?.categoryId).toBe(SUBSCRIPTIONS_CATEGORY_ID);
    });

    it('rejects an archived category', async () => {
      await expect(
        update().execute({ id: RENT_ID, categoryId: ARCHIVED_CATEGORY_ID }),
      ).rejects.toThrow(InactiveCategoryError);
    });

    describe('card', () => {
      beforeEach(async () => {
        world.addNubankCard();
        world.purchases.add(
          aPaymentPurchase({
            id: 'netflix',
            displayName: 'Netflix.com',
            accountId: NUBANK_CARD_ID,
          }),
        );
        await update().execute({
          id: RENT_ID,
          cardAccountId: NUBANK_CARD_ID,
          chargeTransactionId: 'netflix',
        });
      });

      const storedCharge = async () => (await world.expenses.findById(RENT_ID))?.cardCharge;

      it('puts an existing expense on a card', async () => {
        expect(await storedCharge()).toEqual({
          accountId: NUBANK_CARD_ID,
          merchantName: 'Netflix.com',
        });
      });

      it('keeps the card when the change does not mention it', async () => {
        await update().execute({ id: RENT_ID, name: 'Netflix' });

        expect((await storedCharge())?.accountId).toBe(NUBANK_CARD_ID);
      });

      it('learns another merchant without repeating the card', async () => {
        world.purchases.add(
          aPaymentPurchase({ id: 'new', displayName: 'Netflix BR', accountId: NUBANK_CARD_ID }),
        );

        await update().execute({ id: RENT_ID, chargeTransactionId: 'new' });

        expect((await storedCharge())?.merchantName).toBe('Netflix BR');
      });

      it('takes the expense off the card', async () => {
        await update().execute({ id: RENT_ID, cardAccountId: null });

        expect(await storedCharge()).toBeNull();
      });
    });

    it('answers not found for an unknown expense', async () => {
      await expect(update().execute({ id: UNKNOWN_ID, name: 'X' })).rejects.toThrow(
        RecurringExpenseNotFoundError,
      );
    });
  });

  describe('AdjustRecurringValueUseCase', () => {
    const adjust = () =>
      new AdjustRecurringValueUseCase(world.expenses, world.expenses, world.clock);

    beforeEach(async () => {
      await world.expenses.save(aRecurringExpense());
      await world.expenses.save(anEstimatedExpense());
    });

    it('adds a value version from a month after the current one', async () => {
      await adjust().execute({ id: RENT_ID, amountCents: 195000, effectiveFrom: '2027-03' });

      const stored = await world.expenses.findById(RENT_ID);
      expect(stored?.valueVersions).toHaveLength(2);
    });

    it('rejects the current month', async () => {
      await expect(
        adjust().execute({ id: RENT_ID, amountCents: 195000, effectiveFrom: '2026-12' }),
      ).rejects.toThrow(InvalidAdjustmentMonthError);
    });

    it('rejects an estimated expense', async () => {
      await expect(
        adjust().execute({ id: ENERGY_ID, amountCents: 25000, effectiveFrom: '2027-01' }),
      ).rejects.toThrow(ValueAdjustmentNotAllowedError);
    });
  });

  describe('EndRecurringExpenseUseCase', () => {
    const end = () => new EndRecurringExpenseUseCase(world.expenses, world.expenses, world.clock);

    it('makes the current month the last one', async () => {
      await world.expenses.save(aRecurringExpense());

      await end().execute(RENT_ID);

      expect((await world.expenses.findById(RENT_ID))?.endMonth?.toString()).toBe('2026-12');
    });

    it('rejects an expense that only starts later', async () => {
      await world.expenses.save(aRecurringExpense({ startMonth: '2027-02' }));

      await expect(end().execute(RENT_ID)).rejects.toThrow(RecurringExpenseNotStartedError);
    });
  });

  describe('DeleteRecurringExpenseUseCase', () => {
    const deleteExpense = () =>
      new DeleteRecurringExpenseUseCase(world.expenses, world.expenses, world.entries);

    it('deletes only the given expense', async () => {
      await world.expenses.save(aRecurringExpense());
      await world.expenses.save(anEstimatedExpense());

      await deleteExpense().execute(RENT_ID);

      expect((await world.expenses.findAll()).map((expense) => expense.id)).toEqual([ENERGY_ID]);
    });

    it('deletes an ended expense whose entries were never paid', async () => {
      await world.expenses.save(aRecurringExpense({ endMonth: '2026-12' }));
      await world.entries.save(aMonthlyEntry());

      await deleteExpense().execute(RENT_ID);

      expect(await world.expenses.findById(RENT_ID)).toBeNull();
    });

    it('keeps an expense that already had a bill paid', async () => {
      await world.expenses.save(aRecurringExpense());
      await world.entries.save(aMonthlyEntry({ actualCents: 180000 }));

      await expect(deleteExpense().execute(RENT_ID)).rejects.toThrow(
        RecurringExpenseHasSettledEntriesError,
      );
      expect(await world.expenses.findById(RENT_ID)).not.toBeNull();
    });

    it('answers not found for an unknown expense', async () => {
      await expect(deleteExpense().execute(UNKNOWN_ID)).rejects.toThrow(
        RecurringExpenseNotFoundError,
      );
    });
  });
});
