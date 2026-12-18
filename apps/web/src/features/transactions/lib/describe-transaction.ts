import type { TransactionResponse } from '@nestly/shared';

const SEPARATOR = ' · ';
const UNCLASSIFIED_LABEL = 'Sem categoria';

/** "Mercado · Parcela 3 de 10 · Nubank". */
export function describeTransaction(transaction: TransactionResponse): string {
  const { category, installment, institution } = transaction;
  const parts = [
    category?.name ?? UNCLASSIFIED_LABEL,
    installment ? `Parcela ${installment.number} de ${installment.total}` : null,
    institution,
  ];
  return parts.filter((part) => part !== null).join(SEPARATOR);
}
