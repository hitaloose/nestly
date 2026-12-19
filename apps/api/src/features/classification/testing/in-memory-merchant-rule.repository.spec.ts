import { InMemoryCategoryRepository } from '../../categories/testing/in-memory-category.repository';
import { InMemoryMerchantRuleRepository } from './in-memory-merchant-rule.repository';
import { describeMerchantRuleRepositoryContract } from './merchant-rule-repository.contract';

describe('InMemoryMerchantRuleRepository', () => {
  describeMerchantRuleRepositoryContract(async () => ({
    rules: new InMemoryMerchantRuleRepository(),
    categories: new InMemoryCategoryRepository(),
  }));
});
