import { CategoryRuleCount, MerchantRuleReader } from '../application/ports/merchant-rule.reader';
import { MerchantRuleWriter } from '../application/ports/merchant-rule.writer';
import { MerchantRule, MerchantRuleProps } from '../domain/merchant-rule';

export class InMemoryMerchantRuleRepository implements MerchantRuleReader, MerchantRuleWriter {
  private readonly snapshots = new Map<string, MerchantRuleProps>();

  async findByMerchantKeys(merchantKeys: readonly string[]): Promise<MerchantRule[]> {
    return [...this.snapshots.values()]
      .filter((snapshot) => merchantKeys.includes(snapshot.merchantKey))
      .map((snapshot) => MerchantRule.restore(snapshot));
  }

  async countByCategory(): Promise<CategoryRuleCount[]> {
    const counts = new Map<string, number>();
    for (const { categoryId } of this.snapshots.values()) {
      counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
    }
    return [...counts].map(([categoryId, count]) => ({ categoryId, count }));
  }

  async save(rule: MerchantRule): Promise<void> {
    this.snapshots.set(rule.id, {
      id: rule.id,
      merchantKey: rule.merchantKey,
      categoryId: rule.categoryId,
    });
  }
}
