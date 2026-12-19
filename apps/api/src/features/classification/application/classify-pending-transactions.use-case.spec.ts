import { aPurchase, importPurchases } from '../../transactions/testing/import-purchases';
import { ClassificationAlreadyRunningError } from '../domain/classification-errors';
import { MerchantRule } from '../domain/merchant-rule';
import { ClassificationTestWorld } from '../testing/classification-test-world';
import { BatchTransactionClassifier } from './batch-transaction-classifier';
import { ClassifyPendingTransactionsUseCase } from './classify-pending-transactions.use-case';
import { MerchantRuleClassifier } from './merchant-rule-classifier';
import { PendingClassificationLoader } from './pending-classification-loader';
import { ClassificationSuggestion } from './ports/transaction-classifier';

const RESTAURANTS = 'restaurants';
const MARKET = 'market';
const LEISURE = 'leisure';
const ARCHIVED = 'pets';

describe('ClassifyPendingTransactionsUseCase', () => {
  let world: ClassificationTestWorld;
  let classifyPending: ClassifyPendingTransactionsUseCase;

  beforeEach(async () => {
    world = new ClassificationTestWorld();
    await world.addCategory(RESTAURANTS, 'Restaurantes');
    await world.addCategory(MARKET, 'Mercado');
    await world.addCategory(LEISURE, 'Lazer');
    await world.addArchivedCategory(ARCHIVED, 'Pets');
    classifyPending = new ClassifyPendingTransactionsUseCase(
      new PendingClassificationLoader(world.listUnclassified, world.listCategories),
      new MerchantRuleClassifier(world.rules, world.saveClassifications),
      new BatchTransactionClassifier(world.classifier, world.saveClassifications),
    );
  });

  function importIfoodAndCarrefour() {
    return importPurchases(world, [
      aPurchase(),
      aPurchase({ pluggyTransactionId: 'pluggy-carrefour', merchantName: 'Carrefour' }),
    ]);
  }

  async function stateOf(pluggyId: string) {
    const [transaction] = await world.transactions.findByPluggyIds([pluggyId]);
    return {
      status: transaction?.classificationStatus,
      categoryId: transaction?.categoryId,
      suggestedCategoryIds: transaction?.suggestedCategoryIds,
    };
  }

  function answerEveryone(suggestion: Omit<ClassificationSuggestion, 'transactionId'>) {
    world.classifier.answerWith(() => suggestion);
  }

  it('classifies confident suggestions automatically', async () => {
    await importIfoodAndCarrefour();
    answerEveryone({ categoryId: RESTAURANTS, alternativeCategoryIds: [MARKET], confidence: 0.92 });

    const result = await classifyPending.execute();

    expect(await stateOf('pluggy-ifood')).toEqual({
      status: 'auto',
      categoryId: RESTAURANTS,
      suggestedCategoryIds: [],
    });
    expect(result).toEqual({ classified: 2, needsReview: 0, failed: 0 });
  });

  it('flags unsure suggestions for review with the guess first and up to two alternatives', async () => {
    await importPurchases(world, [aPurchase()]);
    answerEveryone({
      categoryId: RESTAURANTS,
      alternativeCategoryIds: [RESTAURANTS, ARCHIVED, 'unknown', MARKET, MARKET, LEISURE],
      confidence: 0.55,
    });

    const result = await classifyPending.execute();

    expect(await stateOf('pluggy-ifood')).toEqual({
      status: 'needs_review',
      categoryId: RESTAURANTS,
      suggestedCategoryIds: [RESTAURANTS, MARKET, LEISURE],
    });
    expect(result).toEqual({ classified: 0, needsReview: 1, failed: 0 });
  });

  it('applies a learned rule without asking the classifier', async () => {
    await importPurchases(world, [aPurchase()]);
    await world.rules.save(
      MerchantRule.create({ id: 'rule-1', merchantKey: 'ifood', categoryId: RESTAURANTS }),
    );

    const result = await classifyPending.execute();

    expect(await stateOf('pluggy-ifood')).toMatchObject({
      status: 'auto',
      categoryId: RESTAURANTS,
    });
    expect(world.classifier.calls).toEqual([]);
    expect(result).toEqual({ classified: 1, needsReview: 0, failed: 0 });
  });

  it('ignores a rule whose category was archived and asks the classifier', async () => {
    await importPurchases(world, [aPurchase()]);
    await world.rules.save(
      MerchantRule.create({ id: 'rule-1', merchantKey: 'ifood', categoryId: ARCHIVED }),
    );
    answerEveryone({ categoryId: RESTAURANTS, alternativeCategoryIds: [], confidence: 0.9 });

    await classifyPending.execute();

    expect(await stateOf('pluggy-ifood')).toMatchObject({
      status: 'auto',
      categoryId: RESTAURANTS,
    });
  });

  it('offers the classifier only the active categories', async () => {
    await importPurchases(world, [aPurchase()]);

    await classifyPending.execute();

    expect(world.classifier.offeredCategories[0]).toEqual([
      { id: LEISURE, name: 'Lazer' },
      { id: MARKET, name: 'Mercado' },
      { id: RESTAURANTS, name: 'Restaurantes' },
    ]);
  });

  it('describes each transaction to the classifier', async () => {
    const imported = await importPurchases(world, [aPurchase()]);

    await classifyPending.execute();

    expect(world.classifier.calls[0]).toEqual([
      {
        id: imported.get('pluggy-ifood')?.id,
        displayName: 'iFood',
        description: 'IFD*IFOOD',
        amountCents: 6490,
        institution: 'Nubank',
        accountKind: 'credit_card',
      },
    ]);
  });

  it('sends the transactions in batches of at most 20', async () => {
    const purchases = Array.from({ length: 45 }, (_, index) =>
      aPurchase({ pluggyTransactionId: `pluggy-${index}`, merchantName: `Loja ${index}` }),
    );
    await importPurchases(world, purchases);

    await classifyPending.execute();

    expect(world.classifier.calls.map((batch) => batch.length)).toEqual([20, 20, 5]);
  });

  it('leaves a failed batch unclassified and goes on with the next one', async () => {
    const purchases = Array.from({ length: 25 }, (_, index) =>
      aPurchase({ pluggyTransactionId: `pluggy-${index}`, merchantName: `Loja ${index}` }),
    );
    await importPurchases(world, purchases);
    answerEveryone({ categoryId: MARKET, alternativeCategoryIds: [], confidence: 0.9 });
    world.classifier.failCall(0);

    const result = await classifyPending.execute();

    expect(result).toEqual({ classified: 5, needsReview: 0, failed: 20 });
    expect(await world.transactions.findUnclassified()).toHaveLength(20);
  });

  it('leaves unclassified a transaction the classifier skipped or put in an inactive category', async () => {
    await importIfoodAndCarrefour();
    world.classifier.answerWith((transaction) =>
      transaction.displayName === 'iFood'
        ? { categoryId: ARCHIVED, alternativeCategoryIds: [], confidence: 0.99 }
        : null,
    );

    const result = await classifyPending.execute();

    expect(result).toEqual({ classified: 0, needsReview: 0, failed: 2 });
    expect(await stateOf('pluggy-ifood')).toMatchObject({ status: 'unclassified' });
  });

  it('does nothing when there is nothing to classify', async () => {
    const result = await classifyPending.execute();

    expect(result).toEqual({ classified: 0, needsReview: 0, failed: 0 });
    expect(world.classifier.calls).toEqual([]);
  });

  it('refuses to start while another classification is running', async () => {
    await importPurchases(world, [aPurchase()]);
    let finishClassifying: (suggestions: ClassificationSuggestion[]) => void = () => undefined;
    const classifying = new Promise<ClassificationSuggestion[]>(
      (resolve) => (finishClassifying = resolve),
    );
    jest.spyOn(world.classifier, 'classify').mockReturnValue(classifying);

    const first = classifyPending.execute();
    await expect(classifyPending.execute()).rejects.toThrow(ClassificationAlreadyRunningError);

    finishClassifying([]);
    await first;
    await expect(classifyPending.execute()).resolves.toBeDefined();
  });
});
