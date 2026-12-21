export type ClassificationStatus = 'unclassified' | 'auto' | 'needs_review' | 'manual';

export type AccountKind = 'credit_card' | 'checking';

/** A credit card of one of the connected banks. */
export interface CardResponse {
  id: string;
  institution: string;
  name: string;
}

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
  /** Ignored by the user, or by the sync as a card bill payment: listed, but in no total. */
  ignored: boolean;
}

export interface TransactionListResponse {
  month: string;
  /** Leaves the ignored transactions out. */
  totalCents: number;
  count: number;
  transactions: TransactionResponse[];
}
