export type ClassificationStatus = 'unclassified' | 'auto' | 'needs_review' | 'manual';

export type AccountKind = 'credit_card' | 'checking';

export interface TransactionInstallmentResponse {
  number: number;
  total: number;
}

export interface TransactionCategoryResponse {
  id: string;
  name: string;
  color: string;
}

export interface TransactionResponse {
  id: string;
  displayName: string;
  amountCents: number;
  /** Local purchase date in America/Sao_Paulo, formatted as YYYY-MM-DD. */
  occurredOn: string;
  institution: string;
  accountKind: AccountKind;
  installment: TransactionInstallmentResponse | null;
  category: TransactionCategoryResponse | null;
  classificationStatus: ClassificationStatus;
  /** The classifier's best guess and alternatives; empty unless the status is needs_review. */
  suggestedCategories: TransactionCategoryResponse[];
}

export interface TransactionListResponse {
  month: string;
  totalCents: number;
  count: number;
  transactions: TransactionResponse[];
}
