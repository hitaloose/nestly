import type { PaymentMethod } from '@nestly/shared';

export interface BankMerchantDetails {
  businessName: string | null;
  cnpj: string | null;
  /** The four digits of the card network's code for the kind of store. */
  mcc: string | null;
}

export interface BankReceiverDetails {
  name: string | null;
  /** A whole CNPJ or a masked CPF. */
  document: string | null;
}

/** An amount paid in another currency, before the bank converted it. */
export interface OriginalAmount {
  currency: string;
  amountCents: number;
}

/** What the bank tells beyond the basic facts; only shown, to help recognize a purchase. */
export interface BankDetails {
  /** ISO instant; null when the bank only knows the day. */
  purchasedAt: string | null;
  cardLastDigits: string | null;
  merchant: BankMerchantDetails | null;
  paymentMethod: PaymentMethod | null;
  receiver: BankReceiverDetails | null;
  originalAmount: OriginalAmount | null;
}

export function areSameBankDetails(current: BankDetails | null, next: BankDetails | null): boolean {
  if (current === null || next === null) {
    return current === next;
  }
  const nextValues = valuesOf(next);
  return valuesOf(current).every((value, index) => value === nextValues[index]);
}

// Listed one by one because the database gives the fields back in another order.
function valuesOf(details: BankDetails): (string | number | null | undefined)[] {
  const { merchant, receiver, originalAmount } = details;
  return [
    details.purchasedAt,
    details.cardLastDigits,
    details.paymentMethod,
    merchant?.businessName,
    merchant?.cnpj,
    merchant?.mcc,
    receiver?.name,
    receiver?.document,
    originalAmount?.currency,
    originalAmount?.amountCents,
  ];
}
