import type { TransactionResponse } from '@nestly/shared';

/** What the purchase adds to a total: nothing once ignored. */
export function countedAmountCents(transaction: TransactionResponse): number {
  return transaction.ignored ? 0 : transaction.amountCents;
}
