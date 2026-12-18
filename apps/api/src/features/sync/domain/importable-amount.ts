import { AccountKind } from '@nestly/shared';

/** A transaction as the bank reports it, before deciding whether it is a purchase. */
export interface ExternalTransaction {
  accountKind: AccountKind;
  /** Bank sign convention: card charges positive, checking debits negative. */
  amountCents: number;
  operationType: string | null;
  category: string | null;
  receiverDocument: string | null;
  accountOwnerDocument: string | null;
}

const BILL_PAYMENT_OPERATION = 'PAGAMENTO_FATURA';
const CARD_PAYMENT_CATEGORY = 'Credit card payment';
const NON_DIGITS = /\D/g;

/**
 * Answers the amount to import (purchases positive, card refunds negative),
 * or null when the transaction is not a purchase.
 */
export function importableAmountCents(transaction: ExternalTransaction): number | null {
  if (transaction.amountCents === 0 || isBillPayment(transaction)) {
    return null;
  }
  return transaction.accountKind === 'credit_card'
    ? transaction.amountCents
    : checkingPurchaseAmount(transaction);
}

function checkingPurchaseAmount(transaction: ExternalTransaction): number | null {
  const isMoneyReceived = transaction.amountCents > 0;
  if (isMoneyReceived || isTransferToOwnAccount(transaction)) {
    return null;
  }
  return -transaction.amountCents;
}

function isBillPayment(transaction: ExternalTransaction): boolean {
  return (
    transaction.operationType === BILL_PAYMENT_OPERATION ||
    transaction.category === CARD_PAYMENT_CATEGORY
  );
}

function isTransferToOwnAccount(transaction: ExternalTransaction): boolean {
  const { receiverDocument, accountOwnerDocument } = transaction;
  if (!receiverDocument || !accountOwnerDocument) {
    return false;
  }
  return digitsOf(receiverDocument) === digitsOf(accountOwnerDocument);
}

function digitsOf(document: string): string {
  return document.replace(NON_DIGITS, '');
}
