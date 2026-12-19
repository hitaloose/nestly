import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MerchantRule } from '../domain/merchant-rule';
import { MERCHANT_RULE_READER, MerchantRuleReader } from './ports/merchant-rule.reader';
import { MERCHANT_RULE_WRITER, MerchantRuleWriter } from './ports/merchant-rule.writer';

/** Keeps a single rule per merchant, creating it or moving it to the new category. */
@Injectable()
export class MerchantRuleRecorder {
  constructor(
    @Inject(MERCHANT_RULE_READER) private readonly reader: MerchantRuleReader,
    @Inject(MERCHANT_RULE_WRITER) private readonly writer: MerchantRuleWriter,
  ) {}

  async record(merchantKey: string, categoryId: string): Promise<void> {
    const [existing] = await this.reader.findByMerchantKeys([merchantKey]);
    if (existing) {
      existing.reassignTo(categoryId);
      return this.writer.save(existing);
    }
    await this.writer.save(MerchantRule.create({ id: randomUUID(), merchantKey, categoryId }));
  }
}
