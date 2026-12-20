import { PaymentCandidateResponse } from '@nestly/shared';
import { PaymentPurchaseDetails } from '../application/ports/payment-purchase.reader';

export function toPaymentCandidateResponse(
  purchase: PaymentPurchaseDetails,
): PaymentCandidateResponse {
  return {
    transactionId: purchase.id,
    displayName: purchase.displayName,
    amountCents: purchase.amount.cents,
    occurredOn: purchase.occurredOn,
    institution: purchase.institution,
  };
}
