import { Injectable } from '@nestjs/common';
import { ClassificationAlreadyRunningError } from '../domain/classification-errors';
import { BatchTransactionClassifier } from './batch-transaction-classifier';
import { ClassificationRunResult } from './classification-run-result';
import { MerchantRuleClassifier } from './merchant-rule-classifier';
import { PendingClassificationLoader } from './pending-classification-loader';

@Injectable()
export class ClassifyPendingTransactionsUseCase {
  // The background trigger and the manual button share this instance, so one flag serializes them.
  private isRunning = false;

  constructor(
    private readonly loader: PendingClassificationLoader,
    private readonly ruleClassifier: MerchantRuleClassifier,
    private readonly batchClassifier: BatchTransactionClassifier,
  ) {}

  async execute(): Promise<ClassificationRunResult> {
    if (this.isRunning) {
      throw new ClassificationAlreadyRunningError();
    }
    this.isRunning = true;
    try {
      return await this.classifyPending();
    } finally {
      this.isRunning = false;
    }
  }

  private async classifyPending(): Promise<ClassificationRunResult> {
    const { pending, categories } = await this.loader.load();
    const byRules = await this.ruleClassifier.classify(pending, categories);
    const byClassifier = await this.batchClassifier.classify(byRules.remaining, categories);
    return { ...byClassifier, classified: byClassifier.classified + byRules.classified };
  }
}
