import { AccountKind } from '@nestly/shared';

export const TRANSACTION_CLASSIFIER = Symbol('TransactionClassifier');

export interface ClassifiableTransaction {
  id: string;
  displayName: string;
  description: string;
  amountCents: number;
  institution: string;
  accountKind: AccountKind;
}

export interface CategoryOption {
  id: string;
  name: string;
}

export interface ClassificationSuggestion {
  transactionId: string;
  categoryId: string;
  alternativeCategoryIds: string[];
  /** From 0 to 1. */
  confidence: number;
}

export interface TransactionClassifier {
  classify(
    transactions: readonly ClassifiableTransaction[],
    categories: readonly CategoryOption[],
  ): Promise<ClassificationSuggestion[]>;
}
