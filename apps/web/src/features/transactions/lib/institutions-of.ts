import type { TransactionResponse } from '@nestly/shared';

const LOCALE = 'pt-BR';

export function institutionsOf(transactions: readonly TransactionResponse[]): string[] {
  const institutions = new Set(transactions.map((transaction) => transaction.institution));
  return [...institutions].sort((a, b) => a.localeCompare(b, LOCALE));
}
