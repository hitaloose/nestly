import { MerchantRule } from '../../domain/merchant-rule';

export const MERCHANT_RULE_READER = Symbol('MerchantRuleReader');

export interface CategoryRuleCount {
  categoryId: string;
  count: number;
}

export interface MerchantRuleReader {
  findByMerchantKeys(merchantKeys: readonly string[]): Promise<MerchantRule[]>;
  countByCategory(): Promise<CategoryRuleCount[]>;
}
