import { AccountKind, ConnectionStatus } from '@nestly/shared';
import { ExternalTransaction } from '../../domain/importable-amount';

export const BANK_DATA_SOURCE = Symbol('BankDataSource');

export interface BankItem {
  itemId: string;
  institution: string;
  status: ConnectionStatus;
  consentExpiresAt: Date | null;
}

export interface BankAccount {
  pluggyAccountId: string;
  kind: AccountKind;
  name: string;
  ownerDocument: string | null;
}

export interface BankTransaction extends Pick<
  ExternalTransaction,
  'amountCents' | 'operationType' | 'category' | 'receiverDocument'
> {
  pluggyTransactionId: string;
  pluggyAccountId: string;
  description: string;
  merchantName: string | null;
  /** Local date in America/Sao_Paulo, YYYY-MM-DD. */
  occurredOn: string;
  installment: { number: number; total: number } | null;
  pluggyStatus: 'pending' | 'posted';
}

export interface BankDataSource {
  fetchItem(itemId: string): Promise<BankItem>;
  fetchAccounts(itemId: string): Promise<BankAccount[]>;
  /** Transactions dated on or after `from` (YYYY-MM-DD). */
  fetchTransactions(pluggyAccountId: string, from: string): Promise<BankTransaction[]>;
}
