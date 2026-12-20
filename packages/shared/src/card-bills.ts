export type CardBillStatus = 'open' | 'closed' | 'paid';

export interface CardBillInstallmentResponse {
  displayName: string;
  number: number;
  total: number;
  amountCents: number;
  /** true for an installment still to come, not yet sent by the bank. */
  projected: boolean;
}

export interface CardBillResponse {
  /** null when the bill is only projected. */
  id: string | null;
  institution: string;
  accountName: string;
  /** The month the bill is due, YYYY-MM. */
  month: string;
  /** YYYY-MM-DD, or null when the card cycle is unknown. */
  closingDate: string | null;
  dueDate: string | null;
  totalCents: number;
  status: CardBillStatus;
  /** true once the bank closed the bill; its total is then the bank's. */
  confirmed: boolean;
  /** true when the app has no bill for the month and only installments make it up. */
  projected: boolean;
  installments: CardBillInstallmentResponse[];
}

export interface CardBillListResponse {
  month: string;
  totalCents: number;
  bills: CardBillResponse[];
}
