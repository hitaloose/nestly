import { TZDate } from '@date-fns/tz';
import { AccountKind, APP_TIME_ZONE, ConnectionStatus } from '@nestly/shared';
import { format } from 'date-fns';
import {
  Account,
  CreditCardBills,
  CreditCardMetadata,
  CreditData,
  Item,
  ItemStatus,
  Transaction,
} from 'pluggy-sdk';
import {
  BankAccount,
  BankBill,
  BankBillingCycle,
  BankItem,
  BankTransaction,
} from '../../application/ports/bank-data-source';
import { toCents } from './pluggy-cents';
import { toBankDetails } from './pluggy-transaction-details';

const LOCAL_DATE_FORMAT = 'yyyy-MM-dd';
const FIRST_INSTALLMENT = 1;
const CALENDAR_DAY_LENGTH = 'YYYY-MM-DD'.length;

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
    billingCycle: toBillingCycle(account.creditData),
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
    billId: transaction.creditCardMetadata?.billId ?? null,
    billForecastMonth: transaction.creditCardMetadata?.billForecastDate ?? null,
    details: toBankDetails(transaction),
  };
}

export function toBankBill(bill: CreditCardBills, pluggyAccountId: string): BankBill {
  return {
    pluggyBillId: bill.id,
    pluggyAccountId,
    dueDate: toCalendarDay(bill.dueDate),
    closingDate: bill.billClosingDate ? toCalendarDay(bill.billClosingDate) : null,
    totalCents: toCents(bill.totalAmount),
    paidCents: bill.payments.reduce((total, payment) => total + toCents(payment.amount), 0),
    payments: bill.payments.map((payment) => ({
      amountCents: toCents(payment.amount),
      paidOn: toCalendarDay(payment.paymentDate),
    })),
  };
}

function toAccountKind(account: Account): AccountKind {
  return account.type === 'CREDIT' ? 'credit_card' : 'checking';
}

// Pluggy sends instants in UTC; the purchase date is the one in Brazil.
function toLocalDate(instant: Date | string): string {
  return format(new TZDate(new Date(instant), APP_TIME_ZONE), LOCAL_DATE_FORMAT);
}

function toBillingCycle(creditData: CreditData | null | undefined): BankBillingCycle | null {
  if (!creditData?.balanceCloseDate || !creditData.balanceDueDate) {
    return null;
  }
  return {
    closeDate: toCalendarDay(creditData.balanceCloseDate),
    dueDate: toCalendarDay(creditData.balanceDueDate),
  };
}

// Bill dates are days, sent as midnight UTC; converting them to Brazil would move them a day back.
function toCalendarDay(day: Date | string): string {
  return new Date(day).toISOString().slice(0, CALENDAR_DAY_LENGTH);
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
  const purchasedOn = metadata?.purchaseDate ? toCalendarDay(metadata.purchaseDate) : null;
  return { number, total, purchasedOn };
}
