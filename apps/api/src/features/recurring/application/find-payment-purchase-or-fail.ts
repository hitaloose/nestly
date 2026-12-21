import { PaymentPurchaseNotFoundError } from '../domain/recurring-errors';
import { PaymentPurchaseDetails, PaymentPurchaseReader } from './ports/payment-purchase.reader';

export async function findPaymentPurchaseOrFail(
  reader: PaymentPurchaseReader,
  transactionId: string,
): Promise<PaymentPurchaseDetails> {
  const [purchase] = await reader.findByIds([transactionId]);
  if (!purchase) {
    throw new PaymentPurchaseNotFoundError(transactionId);
  }
  return purchase;
}
