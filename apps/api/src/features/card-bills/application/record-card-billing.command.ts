/** A bill the bank closed; dates are calendar days YYYY-MM-DD. */
export interface IncomingBill {
  pluggyBillId: string;
  dueDate: string;
  closingDate: string | null;
  totalCents: number;
  paidCents: number;
}

/** What the bank tells about the bill of a purchase already imported. */
export interface IncomingPurchaseBilling {
  pluggyTransactionId: string;
  billId: string | null;
  /** YYYY-MM. */
  billForecastMonth: string | null;
}

export interface CardBillingInput {
  pluggyAccountId: string;
  billingCycle: { closeDate: string; dueDate: string } | null;
  bills: readonly IncomingBill[];
  purchases: readonly IncomingPurchaseBilling[];
}

export interface RecordCardBillingCommand {
  cards: readonly CardBillingInput[];
}
