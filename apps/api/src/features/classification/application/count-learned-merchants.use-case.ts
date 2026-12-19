import { Inject, Injectable } from '@nestjs/common';
import {
  CategoryRuleCount,
  MERCHANT_RULE_READER,
  MerchantRuleReader,
} from './ports/merchant-rule.reader';

@Injectable()
export class CountLearnedMerchantsUseCase {
  constructor(@Inject(MERCHANT_RULE_READER) private readonly reader: MerchantRuleReader) {}

  execute(): Promise<CategoryRuleCount[]> {
    return this.reader.countByCategory();
  }
}
