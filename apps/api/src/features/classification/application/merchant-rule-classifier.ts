import { Inject, Injectable } from '@nestjs/common';
import { UnclassifiedTransaction } from '../../transactions/application/list-unclassified-transactions.use-case';
import {
  ClassificationDecision,
  SaveTransactionClassificationsUseCase,
} from '../../transactions/application/save-transaction-classifications.use-case';
import { ActiveCategories } from './active-categories';
import { MERCHANT_RULE_READER, MerchantRuleReader } from './ports/merchant-rule.reader';

export interface RuleClassificationResult {
  classified: number;
  remaining: UnclassifiedTransaction[];
}

/** Classifies the transactions of merchants the user taught, leaving the rest for the classifier. */
@Injectable()
export class MerchantRuleClassifier {
  constructor(
    @Inject(MERCHANT_RULE_READER) private readonly ruleReader: MerchantRuleReader,
    private readonly saveClassifications: SaveTransactionClassificationsUseCase,
  ) {}

  async classify(
    pending: readonly UnclassifiedTransaction[],
    categories: ActiveCategories,
  ): Promise<RuleClassificationResult> {
    const categoryByMerchant = await this.findUsableRules(pending, categories.ids);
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
    await this.saveClassifications.execute(decisions);
    return { classified: decisions.length, remaining };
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
}
