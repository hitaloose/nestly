import { Inject, Injectable } from '@nestjs/common';
import { UnclassifiedTransaction } from '../../transactions/application/list-unclassified-transactions.use-case';
import {
  ClassificationDecision,
  SaveTransactionClassificationsUseCase,
} from '../../transactions/application/save-transaction-classifications.use-case';
import { ActiveCategories } from './active-categories';
import {
  ClassificationRunResult,
  NOTHING_CLASSIFIED,
  sumResults,
} from './classification-run-result';
import {
  ClassificationSuggestion,
  TRANSACTION_CLASSIFIER,
  TransactionClassifier,
} from './ports/transaction-classifier';
import { splitIntoBatches } from './split-into-batches';
import { suggestionToDecision } from './suggestion-to-decision';
import { toClassifiableTransaction } from './to-classifiable-transaction';

export const CLASSIFICATION_BATCH_SIZE = 20;

/** Asks the classifier about the transactions in batches and saves what it answered. */
@Injectable()
export class BatchTransactionClassifier {
  constructor(
    @Inject(TRANSACTION_CLASSIFIER) private readonly classifier: TransactionClassifier,
    private readonly saveClassifications: SaveTransactionClassificationsUseCase,
  ) {}

  async classify(
    transactions: readonly UnclassifiedTransaction[],
    categories: ActiveCategories,
  ): Promise<ClassificationRunResult> {
    let result = NOTHING_CLASSIFIED;
    for (const batch of splitIntoBatches(transactions, CLASSIFICATION_BATCH_SIZE)) {
      result = sumResults(result, await this.classifyBatch(batch, categories));
    }
    return result;
  }

  // One failed batch must not lose the others; its transactions wait for the next run.
  private async classifyBatch(
    batch: readonly UnclassifiedTransaction[],
    categories: ActiveCategories,
  ): Promise<ClassificationRunResult> {
    try {
      const suggestions = await this.classifier.classify(
        batch.map(toClassifiableTransaction),
        categories.options,
      );
      const decisions = decisionsFor(batch, suggestions, categories.ids);
      await this.saveClassifications.execute(decisions);
      return tally(decisions, batch.length);
    } catch {
      return { ...NOTHING_CLASSIFIED, failed: batch.length };
    }
  }
}

// The classifier may answer for transactions outside the batch; only the batch is trusted.
function decisionsFor(
  batch: readonly UnclassifiedTransaction[],
  suggestions: readonly ClassificationSuggestion[],
  activeCategoryIds: ReadonlySet<string>,
): ClassificationDecision[] {
  const batchIds = new Set(batch.map((item) => item.transaction.id));
  const byTransaction = new Map<string, ClassificationDecision>();
  for (const suggestion of suggestions) {
    const decision = suggestionToDecision(suggestion, activeCategoryIds);
    if (decision && batchIds.has(decision.transactionId)) {
      byTransaction.set(decision.transactionId, decision);
    }
  }
  return [...byTransaction.values()];
}

function tally(
  decisions: readonly ClassificationDecision[],
  batchSize: number,
): ClassificationRunResult {
  const needsReview = decisions.filter((decision) => decision.kind === 'review').length;
  return {
    classified: decisions.length - needsReview,
    needsReview,
    failed: batchSize - decisions.length,
  };
}
