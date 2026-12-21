import { AccountKind, ConnectionStatus } from '@nestly/shared';
import { BankDetails } from '../../../transactions/application/import-transactions.command';
import { ExternalTransaction } from '../../domain/importable-amount';

export const BANK_DATA_SOURCE = Symbol('BankDataSource');

export interface BankItem {
  itemId: string;
  institution: string;
  status: ConnectionStatus;
  consentExpiresAt: Date | null;
}

export type BankTransactionDetails = BankDetails;

/** The current cycle of a credit card, as calendar days YYYY-MM-DD. */
export interface BankBillingCycle {
  closeDate: string;
  dueDate: string;
}

export interface BankAccount {
  pluggyAccountId: string;
  kind: AccountKind;
  name: string;
  ownerDocument: string | null;
  billingCycle: BankBillingCycle | null;
}

/** A credit card bill the bank already closed. Dates are calendar days YYYY-MM-DD. */
export interface BankBill {
  pluggyBillId: string;
  pluggyAccountId: string;
  dueDate: string;
  closingDate: string | null;
  totalCents: number;
  paidCents: number;
  /** paidOn: calendar day YYYY-MM-DD. */
  payments: readonly { amountCents: number; paidOn: string }[];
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
  /** purchasedOn: the day of the purchase (YYYY-MM-DD), the same for all its installments. */
  installment: { number: number; total: number; purchasedOn?: string | null } | null;
  pluggyStatus: 'pending' | 'posted';
  /** The bill of a posted card transaction. */
  billId: string | null;
  /** The month (YYYY-MM) of the bill Pluggy expects a card transaction in. */
  billForecastMonth: string | null;
  /** What else helps to recognize the purchase. */
  details?: BankTransactionDetails | null;
}

export interface BankDataSource {
  fetchItem(itemId: string): Promise<BankItem>;
  fetchAccounts(itemId: string): Promise<BankAccount[]>;
  /** Transactions dated on or after `from` (YYYY-MM-DD). */
  fetchTransactions(pluggyAccountId: string, from: string): Promise<BankTransaction[]>;
  fetchBills(pluggyAccountId: string): Promise<BankBill[]>;
}
