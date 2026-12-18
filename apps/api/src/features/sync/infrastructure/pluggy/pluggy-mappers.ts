import { TZDate } from '@date-fns/tz';
import { AccountKind, APP_TIME_ZONE, ConnectionStatus } from '@nestly/shared';
import { format } from 'date-fns';
import { Account, CreditCardMetadata, Item, ItemStatus, Transaction } from 'pluggy-sdk';
import { BankAccount, BankItem, BankTransaction } from '../../application/ports/bank-data-source';

const CENTS_PER_REAL = 100;
const LOCAL_DATE_FORMAT = 'yyyy-MM-dd';
const FIRST_INSTALLMENT = 1;

const CONNECTION_STATUS_BY_ITEM_STATUS: Record<ItemStatus, ConnectionStatus> = {
  UPDATED: 'active',
  UPDATING: 'active',
  MERGING: 'active',
  LOGIN_ERROR: 'needs_action',
  WAITING_USER_INPUT: 'needs_action',
  WAITING_USER_ACTION: 'needs_action',
  OUTDATED: 'outdated',
};

export function toBankItem(item: Item): BankItem {
  return {
    itemId: item.id,
    institution: item.connector.name,
    status: CONNECTION_STATUS_BY_ITEM_STATUS[item.status],
    consentExpiresAt: item.consentExpiresAt ? new Date(item.consentExpiresAt) : null,
  };
}

export function toBankAccount(account: Account): BankAccount {
  return {
    pluggyAccountId: account.id,
    kind: toAccountKind(account),
    name: account.name,
    ownerDocument: account.taxNumber,
  };
}

export function toBankTransaction(transaction: Transaction): BankTransaction {
  return {
    pluggyTransactionId: transaction.id,
    pluggyAccountId: transaction.accountId,
    description: transaction.description,
    merchantName: transaction.merchant?.name ?? null,
    amountCents: toCents(transaction.amountInAccountCurrency ?? transaction.amount),
    occurredOn: toLocalDate(transaction.date),
    installment: toInstallment(transaction.creditCardMetadata),
    pluggyStatus: transaction.status === 'PENDING' ? 'pending' : 'posted',
    operationType: transaction.operationType,
    category: transaction.category,
    receiverDocument: transaction.paymentData?.receiver?.documentNumber?.value ?? null,
  };
}

function toAccountKind(account: Account): AccountKind {
  return account.type === 'CREDIT' ? 'credit_card' : 'checking';
}

function toCents(amountInReais: number): number {
  return Math.round(amountInReais * CENTS_PER_REAL);
}

// Pluggy sends instants in UTC; the purchase date is the one in Brazil.
function toLocalDate(instant: Date | string): string {
  return format(new TZDate(new Date(instant), APP_TIME_ZONE), LOCAL_DATE_FORMAT);
}

// A single "installment" is a regular purchase, and inconsistent numbers must not fail the sync.
function toInstallment(metadata: CreditCardMetadata | null): BankTransaction['installment'] {
  const number = metadata?.installmentNumber;
  const total = metadata?.totalInstallments;
  if (number === undefined || total === undefined || total <= FIRST_INSTALLMENT) {
    return null;
  }
  if (number < FIRST_INSTALLMENT || number > total) {
    return null;
  }
  return { number, total };
}
