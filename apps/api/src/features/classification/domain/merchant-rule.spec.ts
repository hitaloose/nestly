import { MerchantRule } from './merchant-rule';

describe('MerchantRule', () => {
  it('remembers the category of a merchant', () => {
    const rule = MerchantRule.create({
      id: 'rule-1',
      merchantKey: 'ifood',
      categoryId: 'restaurants',
    });

    expect(rule.merchantKey).toBe('ifood');
    expect(rule.categoryId).toBe('restaurants');
  });

  it('moves the merchant to another category', () => {
    const rule = MerchantRule.create({
      id: 'rule-1',
      merchantKey: 'ifood',
      categoryId: 'restaurants',
    });

    rule.reassignTo('market');

    expect(rule.categoryId).toBe('market');
  });
});
