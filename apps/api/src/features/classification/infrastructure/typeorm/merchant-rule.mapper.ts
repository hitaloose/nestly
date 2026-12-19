import { MerchantRule } from '../../domain/merchant-rule';
import { MerchantRuleOrmEntity } from './merchant-rule.orm-entity';

export function toMerchantRule(entity: MerchantRuleOrmEntity): MerchantRule {
  return MerchantRule.restore({
    id: entity.id,
    merchantKey: entity.merchantKey,
    categoryId: entity.categoryId,
  });
}

export function toMerchantRuleOrmEntity(rule: MerchantRule): MerchantRuleOrmEntity {
  const entity = new MerchantRuleOrmEntity();
  entity.id = rule.id;
  entity.merchantKey = rule.merchantKey;
  entity.categoryId = rule.categoryId;
  return entity;
}
