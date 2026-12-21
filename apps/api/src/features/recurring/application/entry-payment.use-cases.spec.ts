import type { PaymentCandidateFilter } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import {
  MonthlyEntryNotFoundError,
  PaymentPurchaseNotEligibleError,
  PaymentPurchaseNotFoundError,
  PurchaseAlreadyPaysAnotherBillError,
} from '../domain/recurring-errors';
import { aCardCharge, aPaymentPurchase } from '../testing/in-memory-payment-purchase.reader';
import {
  aCardSubscription,
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  ENERGY_ID,
  NETFLIX_ID,
  NUBANK_CARD_ID,
} from '../testing/recurring-builders';
import { RecurringTestWorld } from '../testing/recurring-test-world';
import { EntryPaymentRecorder } from './entry-payment-recorder';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { LinkablePurchaseFinder } from './linkable-purchase-finder';
import { LinkEntryPaymentUseCase } from './link-entry-payment.use-case';
import { ListPaymentCandidatesUseCase } from './list-payment-candidates.use-case';
import { ReopenMonthlyEntryUseCase } from './reopen-monthly-entry.use-case';
import { UnlinkedPurchasesFinder } from './unlinked-purchases-finder';
import { UnlinkEntryPaymentUseCase } from './unlink-entry-payment.use-case';

const ANY_AMOUNT: PaymentCandidateFilter = {
  from: '2026-11-01',
  to: '2027-01-31',
  minCents: null,
  maxCents: null,
};
const RENT_ENTRY = 'rent-december';
const ENERGY_ENTRY = 'energy-december';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('entry payment', () => {
  let world: RecurringTestWorld;
  let listCandidates: ListPaymentCandidatesUseCase;
  let link: LinkEntryPaymentUseCase;
  let unlink: UnlinkEntryPaymentUseCase;

  beforeEach(async () => {
    world = new RecurringTestWorld();
    await world.expenses.save(aRecurringExpense());
    await world.expenses.save(anEstimatedExpense());
    await world.entries.save(aMonthlyEntry({ id: RENT_ENTRY, expectedCents: 180000 }));
    await world.entries.save(
      aMonthlyEntry({ id: ENERGY_ENTRY, recurringExpenseId: ENERGY_ID, expectedCents: 23000 }),
    );
    const entryLoader = new EntryWithExpenseLoader(world.entries, world.expenses);
    listCandidates = new ListPaymentCandidatesUseCase(
      entryLoader,
      new UnlinkedPurchasesFinder(world.purchases, world.entries),
    );
    link = new LinkEntryPaymentUseCase(
      entryLoader,
      new LinkablePurchaseFinder(world.purchases, world.entries),
      new EntryPaymentRecorder(world.entries, world.expenseSaver),
    );
    unlink = new UnlinkEntryPaymentUseCase(world.entries, world.entries);
  });

  const stored = (id: string) => world.entries.findById(id);

  describe('candidates', () => {
    it('lists the purchases of the period, closest amount first', async () => {
      world.purchases.add(aPaymentPurchase({ id: 'market', amount: Money.fromCents(35000) }));
      world.purchases.add(aPaymentPurchase({ id: 'rent-pix', occurredOn: '2026-11-30' }));
      world.purchases.add(aPaymentPurchase({ id: 'october', occurredOn: '2026-10-05' }));

      const candidates = await listCandidates.execute(RENT_ENTRY, ANY_AMOUNT);

      expect(candidates.map((candidate) => candidate.id)).toEqual(['rent-pix', 'market']);
      expect(candidates[0]?.displayName).toBe('Pix Imobiliária Lar');
    });

    it('reaches as far as the filter goes', async () => {
      world.purchases.add(aPaymentPurchase({ id: 'march', occurredOn: '2026-03-05' }));

      const candidates = await listCandidates.execute(RENT_ENTRY, {
        ...ANY_AMOUNT,
        from: '2026-03-01',
      });

      expect(candidates.map((candidate) => candidate.id)).toEqual(['march']);
    });

    it('leaves out the purchases that already paid a bill', async () => {
      world.purchases.add(aPaymentPurchase({ id: 'rent-pix' }));
      world.purchases.add(
        aPaymentPurchase({ id: 'energy-boleto', amount: Money.fromCents(25130) }),
      );
      await link.execute({ entryId: ENERGY_ENTRY, transactionId: 'energy-boleto' });

      const candidates = await listCandidates.execute(RENT_ENTRY, ANY_AMOUNT);

      expect(candidates.map((candidate) => candidate.id)).toEqual(['rent-pix']);
    });

    it('answers not found for an unknown entry', async () => {
      await expect(listCandidates.execute(UNKNOWN_ID, ANY_AMOUNT)).rejects.toThrow(
        MonthlyEntryNotFoundError,
      );
    });
  });

  describe('link', () => {
    it('pays an open fixed bill with the purchase, keeping its expected amount', async () => {
      world.purchases.add(aPaymentPurchase({ amount: Money.fromCents(181000) }));

      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      const entry = await stored(RENT_ENTRY);
      expect(entry?.actual?.cents).toBe(180000);
      expect(entry?.paidByTransactionId).toBe('rent-pix');
    });

    it('settles an estimated bill with the amount of the purchase', async () => {
      world.purchases.add(
        aPaymentPurchase({ id: 'energy-boleto', amount: Money.fromCents(25130) }),
      );

      await link.execute({ entryId: ENERGY_ENTRY, transactionId: 'energy-boleto' });

      expect((await stored(ENERGY_ENTRY))?.actual?.cents).toBe(25130);
    });

    describe('of an expense charged to a card', () => {
      const NETFLIX_ENTRY = 'netflix-december';
      const learnedMerchant = async () =>
        (await world.expenses.findById(NETFLIX_ID))?.cardCharge?.merchantName;

      beforeEach(async () => {
        const cardCharge = { accountId: NUBANK_CARD_ID, merchantName: null };
        await world.expenses.save(aCardSubscription({ cardCharge, startMonth: '2026-11' }));
        await world.entries.save(
          aMonthlyEntry({
            id: NETFLIX_ENTRY,
            recurringExpenseId: NETFLIX_ID,
            expectedCents: 4490,
          }),
        );
      });

      it('learns the merchant and links its other charges', async () => {
        world.purchases.add(aCardCharge());
        world.purchases.add(aCardCharge({ id: 'netflix-nov', occurredOn: '2026-11-10' }));

        await link.execute({ entryId: NETFLIX_ENTRY, transactionId: 'netflix-dec' });

        expect(await learnedMerchant()).toBe('Netflix.com');
        expect(await world.entries.findByPaidTransactionIds(['netflix-nov'])).toHaveLength(1);
      });

      it('learns nothing from a purchase made elsewhere', async () => {
        world.purchases.add(aCardCharge({ id: 'pix', accountId: 'nubank-checking' }));

        await link.execute({ entryId: NETFLIX_ENTRY, transactionId: 'pix' });

        expect(await learnedMerchant()).toBeNull();
      });
    });

    it('lets the same purchase be linked again to the bill it already pays', async () => {
      world.purchases.add(aPaymentPurchase());
      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      expect((await stored(RENT_ENTRY))?.paidByTransactionId).toBe('rent-pix');
    });

    it('refuses a purchase that already pays another bill', async () => {
      world.purchases.add(aPaymentPurchase());
      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      await expect(
        link.execute({ entryId: ENERGY_ENTRY, transactionId: 'rent-pix' }),
      ).rejects.toThrow(PurchaseAlreadyPaysAnotherBillError);
    });

    it('accepts a purchase far from the bill month', async () => {
      world.purchases.add(aPaymentPurchase({ occurredOn: '2026-03-05' }));

      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      expect((await stored(RENT_ENTRY))?.paidByTransactionId).toBe('rent-pix');
    });

    it('refuses a refund', async () => {
      world.purchases.add(aPaymentPurchase({ amount: Money.fromCents(-180000) }));

      await expect(
        link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' }),
      ).rejects.toThrow(PaymentPurchaseNotEligibleError);
    });

    it('answers not found for an unknown purchase or entry', async () => {
      world.purchases.add(aPaymentPurchase());

      await expect(
        link.execute({ entryId: RENT_ENTRY, transactionId: UNKNOWN_ID }),
      ).rejects.toThrow(PaymentPurchaseNotFoundError);
      await expect(
        link.execute({ entryId: UNKNOWN_ID, transactionId: 'rent-pix' }),
      ).rejects.toThrow(MonthlyEntryNotFoundError);
    });
  });

  describe('unlink', () => {
    it('forgets the purchase and keeps the bill settled', async () => {
      world.purchases.add(aPaymentPurchase());
      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      await unlink.execute(RENT_ENTRY);

      const entry = await stored(RENT_ENTRY);
      expect(entry?.paidByTransactionId).toBeNull();
      expect(entry?.status).toBe('settled');
    });

    it('happens when the bill is reopened', async () => {
      world.purchases.add(aPaymentPurchase());
      await link.execute({ entryId: RENT_ENTRY, transactionId: 'rent-pix' });

      await new ReopenMonthlyEntryUseCase(world.entries, world.entries).execute(RENT_ENTRY);

      expect((await stored(RENT_ENTRY))?.paidByTransactionId).toBeNull();
    });

    it('answers not found for an unknown entry', async () => {
      await expect(unlink.execute(UNKNOWN_ID)).rejects.toThrow(MonthlyEntryNotFoundError);
    });
  });
});
