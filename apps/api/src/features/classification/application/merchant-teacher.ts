import { Injectable } from '@nestjs/common';
import { GetTransactionUseCase } from '../../transactions/application/get-transaction.use-case';
import { MerchantReclassifier } from './merchant-reclassifier';
import { MerchantRuleRecorder } from './merchant-rule-recorder';

/** Learns the category of a transaction's merchant and applies it to the merchant right away. */
@Injectable()
export class MerchantTeacher {
  constructor(
    private readonly getTransaction: GetTransactionUseCase,
    private readonly ruleRecorder: MerchantRuleRecorder,
    private readonly reclassifier: MerchantReclassifier,
  ) {}

  async teach(transactionId: string, categoryId: string): Promise<void> {
    const { merchantKey } = await this.getTransaction.execute(transactionId);
    await this.ruleRecorder.record(merchantKey, categoryId);
    await this.reclassifier.reclassify(merchantKey, categoryId);
  }
}
