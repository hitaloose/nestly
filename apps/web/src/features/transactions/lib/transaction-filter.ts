import type { TransactionResponse } from '@nestly/shared';

export type TransactionFilter =
  { kind: 'all' } | { kind: 'institution'; institution: string } | { kind: 'review' };

export const ALL_TRANSACTIONS: TransactionFilter = { kind: 'all' };

export function filterTransactions(
  transactions: readonly TransactionResponse[],
  filter: TransactionFilter,
): TransactionResponse[] {
  return transactions.filter((transaction) => matches(transaction, filter));
}

export function countNeedingReview(transactions: readonly TransactionResponse[]): number {
  return transactions.filter(needsReview).length;
}

export function needsReview(transaction: TransactionResponse): boolean {
  return transaction.classificationStatus === 'needs_review';
}

function matches(transaction: TransactionResponse, filter: TransactionFilter): boolean {
  switch (filter.kind) {
    case 'all':
      return true;
    case 'institution':
      return transaction.institution === filter.institution;
    case 'review':
      return needsReview(transaction);
  }
}
