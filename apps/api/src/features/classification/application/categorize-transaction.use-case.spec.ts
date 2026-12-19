import { TransactionNotFoundError } from '../../transactions/domain/transaction-errors';
import { aPurchase, importPurchases } from '../../transactions/testing/import-purchases';
import { InactiveCategoryError } from '../../categories/domain/category-errors';
import { MerchantRule } from '../domain/merchant-rule';
import { ClassificationTestWorld } from '../testing/classification-test-world';
import { CategorizeTransactionUseCase } from './categorize-transaction.use-case';
import { MerchantReclassifier } from './merchant-reclassifier';
import { MerchantRuleRecorder } from './merchant-rule-recorder';
import { MerchantTeacher } from './merchant-teacher';

const RESTAURANTS = 'restaurants';
const MARKET = 'market';
const ARCHIVED = 'pets';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('CategorizeTransactionUseCase', () => {
  let world: ClassificationTestWorld;
  let categorize: CategorizeTransactionUseCase;
  let ids: Map<string, string>;

  beforeEach(async () => {
    world = new ClassificationTestWorld();
    await world.addCategory(RESTAURANTS, 'Restaurantes');
    await world.addCategory(MARKET, 'Mercado');
    await world.addArchivedCategory(ARCHIVED, 'Pets');
    categorize = new CategorizeTransactionUseCase(
      world.getActiveCategory,
      world.saveClassifications,
      new MerchantTeacher(
        world.getTransaction,
        new MerchantRuleRecorder(world.rules, world.rules),
        new MerchantReclassifier(world.listReclassifiable, world.saveClassifications),
      ),
    );
    const imported = await importPurchases(world, [
      aPurchase(),
      aPurchase({ pluggyTransactionId: 'pluggy-ifood-pending', merchantName: 'IFOOD' }),
      aPurchase({ pluggyTransactionId: 'pluggy-ifood-review', merchantName: 'iFood' }),
      aPurchase({ pluggyTransactionId: 'pluggy-ifood-manual', merchantName: 'iFood' }),
      aPurchase({ pluggyTransactionId: 'pluggy-carrefour', merchantName: 'Carrefour' }),
    ]);
    ids = new Map([...imported].map(([pluggyId, transaction]) => [pluggyId, transaction.id]));
    await world.saveClassifications.execute([
      {
        transactionId: idOf('pluggy-ifood-review'),
        kind: 'review',
        categoryId: MARKET,
        suggestedCategoryIds: [MARKET],
      },
      { transactionId: idOf('pluggy-ifood-manual'), kind: 'manual', categoryId: MARKET },
    ]);
  });

  function idOf(pluggyId: string): string {
    const id = ids.get(pluggyId);
    if (!id) {
      throw new Error(`${pluggyId} was not imported`);
    }
    return id;
  }

  async function stateOf(pluggyId: string) {
    const transaction = await world.transactions.findById(idOf(pluggyId));
    return [transaction?.classificationStatus, transaction?.categoryId];
  }

  it('categorizes the transaction manually', async () => {
    await categorize.execute({
      transactionId: idOf('pluggy-ifood-review'),
      categoryId: RESTAURANTS,
      rememberMerchant: false,
    });

    const transaction = await world.transactions.findById(idOf('pluggy-ifood-review'));
    expect(transaction?.classificationStatus).toBe('manual');
    expect(transaction?.categoryId).toBe(RESTAURANTS);
    expect(transaction?.suggestedCategoryIds).toEqual([]);
  });

  it('leaves the merchant alone when not asked to remember it', async () => {
    await categorize.execute({
      transactionId: idOf('pluggy-ifood'),
      categoryId: RESTAURANTS,
      rememberMerchant: false,
    });

    expect(await world.rules.findByMerchantKeys(['ifood'])).toEqual([]);
    expect(await stateOf('pluggy-ifood-pending')).toEqual(['unclassified', null]);
  });

  it('remembers the merchant and reclassifies its other transactions, except manual ones', async () => {
    await categorize.execute({
      transactionId: idOf('pluggy-ifood'),
      categoryId: RESTAURANTS,
      rememberMerchant: true,
    });

    const [rule] = await world.rules.findByMerchantKeys(['ifood']);
    expect(rule?.categoryId).toBe(RESTAURANTS);
    expect(await stateOf('pluggy-ifood')).toEqual(['manual', RESTAURANTS]);
    expect(await stateOf('pluggy-ifood-pending')).toEqual(['auto', RESTAURANTS]);
    expect(await stateOf('pluggy-ifood-review')).toEqual(['auto', RESTAURANTS]);
    expect(await stateOf('pluggy-ifood-manual')).toEqual(['manual', MARKET]);
    expect(await stateOf('pluggy-carrefour')).toEqual(['unclassified', null]);
  });

  it('moves an existing rule to the new category', async () => {
    await world.rules.save(
      MerchantRule.create({ id: 'rule-1', merchantKey: 'ifood', categoryId: MARKET }),
    );

    await categorize.execute({
      transactionId: idOf('pluggy-ifood'),
      categoryId: RESTAURANTS,
      rememberMerchant: true,
    });

    const rules = await world.rules.findByMerchantKeys(['ifood']);
    expect(rules.map((rule) => [rule.id, rule.categoryId])).toEqual([['rule-1', RESTAURANTS]]);
  });

  it.each([
    ['archived', ARCHIVED],
    ['unknown', 'unknown-category'],
  ])('refuses an %s category', async (_kind, categoryId) => {
    await expect(
      categorize.execute({
        transactionId: idOf('pluggy-ifood'),
        categoryId,
        rememberMerchant: true,
      }),
    ).rejects.toThrow(InactiveCategoryError);
    expect(await stateOf('pluggy-ifood')).toEqual(['unclassified', null]);
    expect(await world.rules.findByMerchantKeys(['ifood'])).toEqual([]);
  });

  it('fails for an unknown transaction', async () => {
    await expect(
      categorize.execute({
        transactionId: UNKNOWN_ID,
        categoryId: RESTAURANTS,
        rememberMerchant: true,
      }),
    ).rejects.toThrow(TransactionNotFoundError);
  });
});
