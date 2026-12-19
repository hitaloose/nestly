import { Inject, Injectable } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { Category } from '../../categories/domain/category';
import {
  ListUnclassifiedTransactionsUseCase,
  UnclassifiedTransaction,
} from '../../transactions/application/list-unclassified-transactions.use-case';
import {
  ClassificationDecision,
  SaveTransactionClassificationsUseCase,
} from '../../transactions/application/save-transaction-classifications.use-case';
import { ClassificationAlreadyRunningError } from '../domain/classification-errors';
import { MERCHANT_RULE_READER, MerchantRuleReader } from './ports/merchant-rule.reader';
import {
  CategoryOption,
  TRANSACTION_CLASSIFIER,
  TransactionClassifier,
} from './ports/transaction-classifier';
import { splitIntoBatches } from './split-into-batches';
import { suggestionToDecision } from './suggestion-to-decision';
import { toClassifiableTransaction } from './to-classifiable-transaction';

export const CLASSIFICATION_BATCH_SIZE = 20;

export interface ClassificationRunResult {
  classified: number;
  needsReview: number;
  failed: number;
}

interface ActiveCategories {
  ids: ReadonlySet<string>;
  options: CategoryOption[];
}

@Injectable()
export class ClassifyPendingTransactionsUseCase {
  // The background trigger and the manual button share this instance, so one flag serializes them.
  private isRunning = false;

  constructor(
    private readonly listUnclassified: ListUnclassifiedTransactionsUseCase,
    private readonly listCategories: ListCategoriesUseCase,
    @Inject(MERCHANT_RULE_READER) private readonly ruleReader: MerchantRuleReader,
    @Inject(TRANSACTION_CLASSIFIER) private readonly classifier: TransactionClassifier,
    private readonly saveClassifications: SaveTransactionClassificationsUseCase,
  ) {}

  async execute(): Promise<ClassificationRunResult> {
    if (this.isRunning) {
      throw new ClassificationAlreadyRunningError();
    }
    this.isRunning = true;
    try {
      return await this.classifyPending();
    } finally {
      this.isRunning = false;
    }
  }

  private async classifyPending(): Promise<ClassificationRunResult> {
    const pending = await this.listUnclassified.execute();
    const categories = toActiveCategories(await this.listCategories.execute());
    const { decisions, remaining } = await this.applyRules(pending, categories.ids);
    await this.saveClassifications.execute(decisions);
    const fromClassifier = await this.classifyInBatches(remaining, categories);
    return { ...fromClassifier, classified: fromClassifier.classified + decisions.length };
  }

  private async applyRules(
    pending: readonly UnclassifiedTransaction[],
    activeCategoryIds: ReadonlySet<string>,
  ): Promise<{ decisions: ClassificationDecision[]; remaining: UnclassifiedTransaction[] }> {
    const categoryByMerchant = await this.findUsableRules(pending, activeCategoryIds);
    const decisions: ClassificationDecision[] = [];
    const remaining: UnclassifiedTransaction[] = [];
    for (const item of pending) {
      const categoryId = categoryByMerchant.get(item.transaction.merchantKey);
      if (categoryId) {
        decisions.push({ transactionId: item.transaction.id, kind: 'auto', categoryId });
      } else {
        remaining.push(item);
      }
    }
    return { decisions, remaining };
  }

  // A rule pointing to an archived category stays stored but does not apply until it is reactivated.
  private async findUsableRules(
    pending: readonly UnclassifiedTransaction[],
    activeCategoryIds: ReadonlySet<string>,
  ): Promise<Map<string, string>> {
    const merchantKeys = [...new Set(pending.map((item) => item.transaction.merchantKey))];
    const rules = await this.ruleReader.findByMerchantKeys(merchantKeys);
    return new Map(
      rules
        .filter((rule) => activeCategoryIds.has(rule.categoryId))
        .map((rule) => [rule.merchantKey, rule.categoryId]),
    );
  }

  private async classifyInBatches(
    remaining: readonly UnclassifiedTransaction[],
    categories: ActiveCategories,
  ): Promise<ClassificationRunResult> {
    const result: ClassificationRunResult = { classified: 0, needsReview: 0, failed: 0 };
    for (const batch of splitIntoBatches(remaining, CLASSIFICATION_BATCH_SIZE)) {
      addTo(result, await this.classifyBatch(batch, categories));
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
      const decisions = decisionsFor(
        batch,
        suggestions.map((s) => suggestionToDecision(s, categories.ids)),
      );
      await this.saveClassifications.execute(decisions);
      return tally(decisions, batch.length);
    } catch {
      return { classified: 0, needsReview: 0, failed: batch.length };
    }
  }
}

function toActiveCategories(categories: readonly Category[]): ActiveCategories {
  const active = categories.filter((category) => !category.isArchived);
  return {
    ids: new Set(active.map((category) => category.id)),
    options: active.map((category) => ({ id: category.id, name: category.name.value })),
  };
}

// The classifier may answer for transactions outside the batch; only the batch is trusted.
function decisionsFor(
  batch: readonly UnclassifiedTransaction[],
  candidates: ReadonlyArray<ClassificationDecision | null>,
): ClassificationDecision[] {
  const batchIds = new Set(batch.map((item) => item.transaction.id));
  const byTransaction = new Map<string, ClassificationDecision>();
  for (const decision of candidates) {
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
  const classified = decisions.length - needsReview;
  return { classified, needsReview, failed: batchSize - decisions.length };
}

function addTo(total: ClassificationRunResult, part: ClassificationRunResult): void {
  total.classified += part.classified;
  total.needsReview += part.needsReview;
  total.failed += part.failed;
}
