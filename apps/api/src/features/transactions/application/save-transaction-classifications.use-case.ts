import { Inject, Injectable } from '@nestjs/common';
import { Transaction } from '../domain/transaction';
import { findTransactionOrFail } from './find-transaction-or-fail';
import { TRANSACTION_READER, TransactionReader } from './ports/transaction.reader';
import { TRANSACTION_WRITER, TransactionWriter } from './ports/transaction.writer';

interface AutomaticClassification {
  transactionId: string;
  kind: 'auto';
  categoryId: string;
}

interface ReviewClassification {
  transactionId: string;
  kind: 'review';
  categoryId: string;
  suggestedCategoryIds: readonly string[];
}

interface ManualClassification {
  transactionId: string;
  kind: 'manual';
  categoryId: string;
}

export type ClassificationDecision =
  AutomaticClassification | ReviewClassification | ManualClassification;

@Injectable()
export class SaveTransactionClassificationsUseCase {
  constructor(
    @Inject(TRANSACTION_READER) private readonly reader: TransactionReader,
    @Inject(TRANSACTION_WRITER) private readonly writer: TransactionWriter,
  ) {}

  async execute(decisions: readonly ClassificationDecision[]): Promise<void> {
    const classified: Transaction[] = [];
    for (const decision of decisions) {
      const transaction = await findTransactionOrFail(this.reader, decision.transactionId);
      applyDecision(transaction, decision);
      classified.push(transaction);
    }
    await this.writer.saveMany(classified);
  }
}

function applyDecision(transaction: Transaction, decision: ClassificationDecision): void {
  switch (decision.kind) {
    case 'auto':
      return transaction.classifyAutomatically(decision.categoryId);
    case 'review':
      return transaction.flagForReview(decision.categoryId, decision.suggestedCategoryIds);
    case 'manual':
      return transaction.categorizeManually(decision.categoryId);
  }
}
