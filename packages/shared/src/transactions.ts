export type ClassificationStatus = 'unclassified' | 'auto' | 'needs_review' | 'manual';

export type AccountKind = 'credit_card' | 'checking';

export type PaymentMethod = 'pix' | 'boleto' | 'transfer' | 'debit_card';

/** A credit card of one of the connected banks. */
export interface CardResponse {
  id: string;
  institution: string;
  name: string;
}

export interface TransactionInstallmentResponse {
  number: number;
  total: number;
  /** YYYY-MM-DD of the purchase itself, when the bank tells it. */
  purchasedOn: string | null;
}

export interface TransactionCategoryResponse {
  id: string;
  name: string;
  color: string;
}

/** What the bank tells to help recognize a purchase; each part is null when it does not tell it. */
export interface TransactionDetailsResponse {
  /** ISO instant. For an installment, it is when the whole purchase was made. */
  purchasedAt: string | null;
  cardLastDigits: string | null;
  merchant: {
    businessName: string | null;
    cnpj: string | null;
    /** Card network code of the kind of store, four digits. */
    mcc: string | null;
  } | null;
  /** How a checking account purchase was paid. */
  paymentMethod: PaymentMethod | null;
  receiver: {
    name: string | null;
    /** A whole CNPJ or a masked CPF. */
    document: string | null;
  } | null;
  /** The amount in the currency of a purchase abroad. */
  originalAmount: { currency: string; amountCents: number } | null;
}

export interface TransactionResponse {
  id: string;
  displayName: string;
  /** As the bank statement names it. */
  description: string;
  amountCents: number;
  /** Local purchase date in America/Sao_Paulo, formatted as YYYY-MM-DD. */
  occurredOn: string;
  institution: string;
  accountName: string;
  accountKind: AccountKind;
  installment: TransactionInstallmentResponse | null;
  category: TransactionCategoryResponse | null;
  classificationStatus: ClassificationStatus;
  /** The classifier's best guess and alternatives; empty unless the status is needs_review. */
  suggestedCategories: TransactionCategoryResponse[];
  /** Ignored by the user, or by the sync as a card bill payment: listed, but in no total. */
  ignored: boolean;
  /** The bank has not confirmed the purchase yet. */
  pending: boolean;
  /** null for purchases imported before the app kept them. */
  details: TransactionDetailsResponse | null;
}

export interface TransactionListResponse {
  month: string;
  /** Leaves the ignored transactions out. */
  totalCents: number;
  count: number;
  transactions: TransactionResponse[];
}
