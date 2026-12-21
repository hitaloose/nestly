import type { TransactionResponse } from '@nestly/shared';
import { countedAmountCents } from './counted-amount';

export interface TransactionDay {
  date: string;
  totalCents: number;
  transactions: TransactionResponse[];
}

/** Groups consecutive transactions of the same date, keeping their order. */
export function groupByDay(transactions: readonly TransactionResponse[]): TransactionDay[] {
  const days: TransactionDay[] = [];
  for (const transaction of transactions) {
    const current = days.at(-1);
    if (current?.date === transaction.occurredOn) {
      current.transactions.push(transaction);
      current.totalCents += countedAmountCents(transaction);
    } else {
      days.push(startDay(transaction));
    }
  }
  return days;
}

function startDay(transaction: TransactionResponse): TransactionDay {
  return {
    date: transaction.occurredOn,
    totalCents: countedAmountCents(transaction),
    transactions: [transaction],
  };
}
