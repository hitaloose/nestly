export const BILL_PAYMENT_READER = Symbol('BillPaymentReader');

export interface BillPaymentReader {
  /** Which of the given purchases paid a monthly entry. */
  paidAmong(transactionIds: readonly string[]): Promise<string[]>;
}
