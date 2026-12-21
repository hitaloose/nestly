import { Money } from '../../../shared/domain/money';
import { Transaction } from './transaction';

/** The total of the purchases that count toward spending. */
export function sumTransactionAmounts(transactions: readonly Transaction[]): Money {
  return Money.sum(
    transactions
      .filter((transaction) => !transaction.ignored)
      .map((transaction) => transaction.facts.amount),
  );
}
