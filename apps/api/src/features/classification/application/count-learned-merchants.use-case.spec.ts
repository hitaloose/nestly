import { MerchantRule } from '../domain/merchant-rule';
import { InMemoryMerchantRuleRepository } from '../testing/in-memory-merchant-rule.repository';
import { CountLearnedMerchantsUseCase } from './count-learned-merchants.use-case';

describe('CountLearnedMerchantsUseCase', () => {
  it('counts the learned merchants of each category', async () => {
    const rules = new InMemoryMerchantRuleRepository();
    await rules.save(
      MerchantRule.create({ id: 'r1', merchantKey: 'ifood', categoryId: 'restaurants' }),
    );
    await rules.save(
      MerchantRule.create({ id: 'r2', merchantKey: 'rappi', categoryId: 'restaurants' }),
    );

    const counts = await new CountLearnedMerchantsUseCase(rules).execute();

    expect(counts).toEqual([{ categoryId: 'restaurants', count: 2 }]);
  });
});
