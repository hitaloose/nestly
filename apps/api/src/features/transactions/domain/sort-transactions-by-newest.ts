import { Transaction } from './transaction';

export function sortTransactionsByNewest(transactions: readonly Transaction[]): Transaction[] {
  // YYYY-MM-DD strings sort the same way as the dates they represent.
  return [...transactions].sort((first, second) =>
    second.facts.occurredOn.value.localeCompare(first.facts.occurredOn.value),
  );
}
