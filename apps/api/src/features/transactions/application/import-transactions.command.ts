import { AccountKind } from '@nestly/shared';
import { PluggyTransactionStatus } from '../domain/transaction';

export interface IncomingAccount {
  pluggyAccountId: string;
  institution: string;
  kind: AccountKind;
  name: string;
}

export interface IncomingTransaction {
  pluggyTransactionId: string;
  pluggyAccountId: string;
  description: string;
  merchantName: string | null;
  /** Positive for a purchase, negative for a refund. */
  amountCents: number;
  /** Local purchase date, YYYY-MM-DD. */
  occurredOn: string;
  /** purchasedOn: YYYY-MM-DD, when the bank tells it. */
  installment: { number: number; total: number; purchasedOn?: string | null } | null;
  pluggyStatus: PluggyTransactionStatus;
}

export interface ImportTransactionsCommand {
  accounts: readonly IncomingAccount[];
  transactions: readonly IncomingTransaction[];
}

export interface ImportTransactionsResult {
  created: number;
  updated: number;
}
