import { Money } from '../../../shared/domain/money';
import { Transaction } from './transaction';

export function sumTransactionAmounts(transactions: readonly Transaction[]): Money {
  return Money.sum(transactions.map((transaction) => transaction.facts.amount));
}
