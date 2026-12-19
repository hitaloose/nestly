import { Logger } from '@nestjs/common';
import { aPurchase, importPurchases } from '../../../transactions/testing/import-purchases';
import { BatchTransactionClassifier } from '../../application/batch-transaction-classifier';
import { ClassifyPendingTransactionsUseCase } from '../../application/classify-pending-transactions.use-case';
import { MerchantRuleClassifier } from '../../application/merchant-rule-classifier';
import { PendingClassificationLoader } from '../../application/pending-classification-loader';
import { ClassificationAlreadyRunningError } from '../../domain/classification-errors';
import { ClassificationTestWorld } from '../../testing/classification-test-world';
import { BackgroundClassificationTrigger } from './background-classification-trigger';

describe('BackgroundClassificationTrigger', () => {
  let world: ClassificationTestWorld;
  let classifyPending: ClassifyPendingTransactionsUseCase;
  let trigger: BackgroundClassificationTrigger;
  let logError: jest.SpyInstance;

  beforeEach(async () => {
    world = new ClassificationTestWorld();
    await world.addCategory('restaurants', 'Restaurantes');
    classifyPending = new ClassifyPendingTransactionsUseCase(
      new PendingClassificationLoader(world.listUnclassified, world.listCategories),
      new MerchantRuleClassifier(world.rules, world.saveClassifications),
      new BatchTransactionClassifier(world.classifier, world.saveClassifications),
    );
    trigger = new BackgroundClassificationTrigger(classifyPending);
    logError = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('classifies the pending transactions after a sync without holding it', async () => {
    await importPurchases(world, [aPurchase()]);
    world.classifier.answerWith(() => ({
      categoryId: 'restaurants',
      alternativeCategoryIds: [],
      confidence: 0.9,
    }));

    expect(trigger.onSyncCompleted()).toBeUndefined();
    await trigger.whenIdle();

    expect(await world.transactions.findUnclassified()).toEqual([]);
  });

  it('only logs a failure', async () => {
    jest.spyOn(classifyPending, 'execute').mockRejectedValue(new Error('Database is down'));

    trigger.onSyncCompleted();
    await trigger.whenIdle();

    expect(logError).toHaveBeenCalledWith(expect.stringContaining('Database is down'));
  });

  it('stays quiet when a classification is already running', async () => {
    jest
      .spyOn(classifyPending, 'execute')
      .mockRejectedValue(new ClassificationAlreadyRunningError());

    trigger.onSyncCompleted();
    await trigger.whenIdle();

    expect(logError).not.toHaveBeenCalled();
  });
});
