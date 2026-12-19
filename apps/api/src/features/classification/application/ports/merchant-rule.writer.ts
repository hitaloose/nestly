import { MerchantRule } from '../../domain/merchant-rule';

export const MERCHANT_RULE_WRITER = Symbol('MerchantRuleWriter');

export interface MerchantRuleWriter {
  save(rule: MerchantRule): Promise<void>;
}
