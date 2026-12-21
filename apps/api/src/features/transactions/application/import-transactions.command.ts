import { AccountKind } from '@nestly/shared';
import { BankDetails } from '../domain/bank-details';
import { PluggyTransactionStatus } from '../domain/transaction';

export type { BankDetails } from '../domain/bank-details';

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
  /** Left out when the bank tells nothing else about the purchase. */
  details?: BankDetails | null;
}

export interface ImportTransactionsCommand {
  accounts: readonly IncomingAccount[];
  transactions: readonly IncomingTransaction[];
}

export interface ImportTransactionsResult {
  createdIds: string[];
  updated: number;
}
