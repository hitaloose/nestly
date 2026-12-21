import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CategoryWriter } from '../../categories/application/ports/category.writer';
import { Category } from '../../categories/domain/category';
import { CategoryColor } from '../../categories/domain/category-color';
import { CategoryName } from '../../categories/domain/category-name';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Installment } from '../domain/installment';
import { Transaction, TransactionFacts } from '../domain/transaction';
import { TransactionFingerprint } from '../domain/transaction-fingerprint';
import { AccountWriter } from '../application/ports/account.writer';
import { TransactionReader } from '../application/ports/transaction.reader';
import { TransactionWriter } from '../application/ports/transaction.writer';
import { aBankDetails } from './bank-details';
import { buildNubankCard, NUBANK_CARD_ID } from './account-repository.contract';

export type TransactionRepository = TransactionReader & TransactionWriter;

export interface TransactionRepositoryFixture {
  transactions: TransactionRepository;
  accounts: AccountWriter;
  categories: CategoryWriter;
}

const HOME_CATEGORY_ID = '8e617f9a-a2b3-44c5-9de6-07182a3b4c56';
const SHOPPING_CATEGORY_ID = '9f7280ab-b3c4-45d6-aef7-182a3b4c5d67';
const MARKET_CATEGORY_ID = 'a08391bc-c4d5-46e7-bf08-2a3b4c5d6e78';

function buildCategories(): Category[] {
  const namesById: ReadonlyArray<readonly [string, string]> = [
    [HOME_CATEGORY_ID, 'Moradia'],
    [SHOPPING_CATEGORY_ID, 'Compras'],
    [MARKET_CATEGORY_ID, 'Mercado'],
  ];
  return namesById.map(([id, name]) =>
    Category.create({
      id,
      name: CategoryName.create(name),
      color: CategoryColor.create('#2A5F96'),
    }),
  );
}

const IFOOD_ID = '5b3e4d6c-7f80-4192-acb3-d4e5f6071823';
const MAGALU_ID = '6c4f5e7d-8091-42a3-bdc4-e5f607182934';
const UBER_ID = '7d506f8e-91a2-43b4-ced5-f60718293a45';

function buildTransaction(id: string, occurredOn: string, facts: Partial<TransactionFacts> = {}) {
  return Transaction.create({
    id,
    pluggyTransactionId: `pluggy-${id}`,
    facts: {
      accountId: NUBANK_CARD_ID,
      description: 'COMPRA',
      merchantName: null,
      amount: Money.fromCents(1000),
      occurredOn: CalendarDate.parse(occurredOn),
      installment: null,
      pluggyStatus: 'pending',
      details: null,
      ...facts,
    },
  });
}

export function describeTransactionRepositoryContract(
  createFixture: () => Promise<TransactionRepositoryFixture>,
): void {
  let repository: TransactionRepository;

  beforeEach(async () => {
    const fixture = await createFixture();
    await fixture.accounts.saveMany([buildNubankCard()]);
    await fixture.categories.saveMany(buildCategories());
    repository = fixture.transactions;
  });

  it('finds a saved transaction by Pluggy id with its whole state', async () => {
    const magalu = Transaction.restore({
      id: MAGALU_ID,
      pluggyTransactionId: 'pluggy-magalu',
      facts: {
        accountId: NUBANK_CARD_ID,
        description: 'MAGAZINELUIZA',
        merchantName: 'Magazine Luiza',
        amount: Money.fromCents(-3990),
        occurredOn: CalendarDate.parse('2026-12-16'),
        installment: Installment.create(3, 10, CalendarDate.parse('2026-10-14')),
        pluggyStatus: 'posted',
        details: aBankDetails(),
      },
      categoryId: HOME_CATEGORY_ID,
      classificationStatus: 'needs_review',
      suggestedCategoryIds: [HOME_CATEGORY_ID, SHOPPING_CATEGORY_ID],
      spending: 'ignored_by_user',
    });
    await repository.saveMany([magalu]);

    const [found] = await repository.findByPluggyIds(['pluggy-magalu']);

    expect(found?.id).toBe(MAGALU_ID);
    expect(found?.hasFacts(magalu.facts)).toBe(true);
    expect(found?.categoryId).toBe(HOME_CATEGORY_ID);
    expect(found?.classificationStatus).toBe('needs_review');
    expect(found?.suggestedCategoryIds).toEqual([HOME_CATEGORY_ID, SHOPPING_CATEGORY_ID]);
    expect(found?.ignored).toBe(true);
  });

  it('answers an empty list for unknown or no Pluggy ids', async () => {
    expect(await repository.findByPluggyIds(['pluggy-unknown'])).toEqual([]);
    expect(await repository.findByPluggyIds([])).toEqual([]);
  });

  it('finds only the transactions of the given month', async () => {
    await repository.saveMany([
      buildTransaction(IFOOD_ID, '2026-12-01'),
      buildTransaction(MAGALU_ID, '2026-12-31'),
      buildTransaction(UBER_ID, '2026-11-30'),
    ]);

    const found = await repository.findByMonth(YearMonth.parse('2026-12'));

    expect(found.map((transaction) => transaction.id).sort()).toEqual([IFOOD_ID, MAGALU_ID].sort());
  });

  it('finds the transactions of a period, both of its ends included', async () => {
    await repository.saveMany([
      buildTransaction(IFOOD_ID, '2026-10-05'),
      buildTransaction(MAGALU_ID, '2026-12-31'),
      buildTransaction(UBER_ID, '2027-01-01'),
    ]);

    const found = await repository.findInPeriod(
      CalendarDate.parse('2026-10-05'),
      CalendarDate.parse('2026-12-31'),
    );

    expect(found.map((transaction) => transaction.id).sort()).toEqual([IFOOD_ID, MAGALU_ID].sort());
  });

  it('updates a transaction saved again', async () => {
    const ifood = buildTransaction(IFOOD_ID, '2026-12-17');
    await repository.saveMany([ifood]);

    ifood.updateFacts({ ...ifood.facts, pluggyStatus: 'posted', amount: Money.fromCents(1200) });
    await repository.saveMany([ifood]);

    const [found] = await repository.findByPluggyIds([ifood.pluggyTransactionId]);
    expect(found?.facts.pluggyStatus).toBe('posted');
    expect(found?.facts.amount.cents).toBe(1200);
  });

  it('finds the transactions with any of the given fingerprints', async () => {
    const magalu = buildTransaction(MAGALU_ID, '2026-12-16', {
      description: 'MAGAZINELUIZA',
      installment: Installment.create(3, 10),
    });
    const ifood = buildTransaction(IFOOD_ID, '2026-12-17', { description: 'IFD*IFOOD' });
    const otherDay = buildTransaction(UBER_ID, '2026-12-15', { description: 'IFD*IFOOD' });
    await repository.saveMany([magalu, ifood, otherDay]);

    const found = await repository.findByFingerprints([
      TransactionFingerprint.of({ ...magalu.facts, pluggyStatus: 'posted' }),
      TransactionFingerprint.of(ifood.facts),
    ]);

    expect(found.map((transaction) => transaction.id).sort()).toEqual([IFOOD_ID, MAGALU_ID].sort());
    expect(await repository.findByFingerprints([])).toEqual([]);
  });

  it('finds a transaction moved to another Pluggy id by its new id only', async () => {
    const ifood = buildTransaction(IFOOD_ID, '2026-12-17');
    await repository.saveMany([ifood]);

    ifood.rekey('pluggy-reappeared');
    await repository.saveMany([ifood]);

    expect(await repository.findByPluggyIds([`pluggy-${IFOOD_ID}`])).toEqual([]);
    expect((await repository.findByPluggyIds(['pluggy-reappeared']))[0]?.id).toBe(IFOOD_ID);
  });

  it('finds a transaction by id, or null when unknown', async () => {
    await repository.saveMany([buildTransaction(IFOOD_ID, '2026-12-17')]);

    expect((await repository.findById(IFOOD_ID))?.id).toBe(IFOOD_ID);
    expect(await repository.findById(UBER_ID)).toBeNull();
  });

  it('finds transactions by id, ignoring unknown ids', async () => {
    await repository.saveMany([
      buildTransaction(IFOOD_ID, '2026-12-17'),
      buildTransaction(MAGALU_ID, '2026-12-16'),
    ]);

    const found = await repository.findByIds([IFOOD_ID, UBER_ID]);

    expect(found.map((transaction) => transaction.id)).toEqual([IFOOD_ID]);
    expect(await repository.findByIds([])).toEqual([]);
  });

  it('finds only the unclassified transactions', async () => {
    const classified = buildTransaction(MAGALU_ID, '2026-12-16');
    classified.classifyAutomatically(HOME_CATEGORY_ID);
    await repository.saveMany([buildTransaction(IFOOD_ID, '2026-12-17'), classified]);

    const found = await repository.findUnclassified();

    expect(found.map((transaction) => transaction.id)).toEqual([IFOOD_ID]);
  });

  it('finds the reclassifiable transactions of a merchant, leaving the manual ones out', async () => {
    const reviewed = buildTransaction(IFOOD_ID, '2026-12-17', { merchantName: 'iFood' });
    reviewed.flagForReview(MARKET_CATEGORY_ID, [MARKET_CATEGORY_ID]);
    const manual = buildTransaction(MAGALU_ID, '2026-12-16', { merchantName: 'IFOOD ' });
    manual.categorizeManually(MARKET_CATEGORY_ID);
    const otherMerchant = buildTransaction(UBER_ID, '2026-12-15', { merchantName: 'Uber' });
    await repository.saveMany([reviewed, manual, otherMerchant]);

    const found = await repository.findReclassifiableByMerchantKey('ifood');

    expect(found.map((transaction) => transaction.id)).toEqual([IFOOD_ID]);
  });
}
