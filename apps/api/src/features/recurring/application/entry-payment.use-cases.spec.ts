import { Money } from '../../../shared/domain/money';
import {
  MonthlyEntryNotFoundError,
  PaymentPurchaseNotEligibleError,
  PaymentPurchaseNotFoundError,
  PurchaseAlreadyPaysAnotherBillError,
} from '../domain/recurring-errors';
import { aPaymentPurchase } from '../testing/in-memory-payment-purchase.reader';
import {
  aMonthlyEntry,
  aRecurringExpense,
  anEstimatedExpense,
  ENERGY_ID,
} from '../testing/recurring-builders';
import { RecurringTestWorld } from '../testing/recurring-test-world';
import { EntryWithExpenseLoader } from './entry-with-expense-loader';
import { LinkablePurchaseFinder } from './linkable-purchase-finder';
import { LinkEntryPaymentUseCase } from './link-entry-payment.use-case';
import { ListPaymentCandidatesUseCase } from './list-payment-candidates.use-case';
import { ReopenMonthlyEntryUseCase } from './reopen-monthly-entry.use-case';
import { UnlinkEntryPaymentUseCase } from './unlink-entry-payment.use-case';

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
    listCandidates = new ListPaymentCandidatesUseCase(entryLoader, world.entries, world.purchases);
    link = new LinkEntryPaymentUseCase(
      entryLoader,
      new LinkablePurchaseFinder(world.purchases, world.entries),
      world.entries,
    );
    unlink = new UnlinkEntryPaymentUseCase(world.entries, world.entries);
  });

  const stored = (id: string) => world.entries.findById(id);

  describe('candidates', () => {
    it('lists the purchases around the bill month, closest amount first', async () => {
      world.purchases.add(aPaymentPurchase({ id: 'market', amount: Money.fromCents(35000) }));
      world.purchases.add(aPaymentPurchase({ id: 'rent-pix', occurredOn: '2026-11-30' }));
      world.purchases.add(aPaymentPurchase({ id: 'october', occurredOn: '2026-10-05' }));

      const candidates = await listCandidates.execute(RENT_ENTRY);

      expect(candidates.map((candidate) => candidate.id)).toEqual(['rent-pix', 'market']);
      expect(candidates[0]?.displayName).toBe('Pix Imobiliária Lar');
    });

    it('leaves out the purchases that already paid a bill', async () => {
      world.purchases.add(aPaymentPurchase({ id: 'rent-pix' }));
      world.purchases.add(
        aPaymentPurchase({ id: 'energy-boleto', amount: Money.fromCents(25130) }),
      );
      await link.execute({ entryId: ENERGY_ENTRY, transactionId: 'energy-boleto' });

      const candidates = await listCandidates.execute(RENT_ENTRY);

      expect(candidates.map((candidate) => candidate.id)).toEqual(['rent-pix']);
    });

    it('answers not found for an unknown entry', async () => {
      await expect(listCandidates.execute(UNKNOWN_ID)).rejects.toThrow(MonthlyEntryNotFoundError);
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

    it('refuses a purchase too far from the bill month', async () => {
      world.purchases.add(aPaymentPurchase({ occurredOn: '2026-10-05' }));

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
