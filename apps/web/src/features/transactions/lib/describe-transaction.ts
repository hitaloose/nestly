import type { TransactionResponse } from '@nestly/shared';

const SEPARATOR = ' · ';
const UNCLASSIFIED_LABEL = 'Sem categoria';
const NEEDS_REVIEW_LABEL = 'Sem certeza da categoria';
const IGNORED_LABEL = 'Ignorada nos gastos';

/** "Moradia · Paga: Aluguel · Parcela 3 de 10 · Nubank". */
export function describeTransaction(
  transaction: TransactionResponse,
  paidBillName: string | null,
): string {
  const { installment, institution } = transaction;
  const parts = [
    transaction.ignored ? IGNORED_LABEL : classificationLabel(transaction),
    paidBillName ? `Paga: ${paidBillName}` : null,
    installment ? `Parcela ${installment.number} de ${installment.total}` : null,
    institution,
  ];
  return parts.filter((part) => part !== null).join(SEPARATOR);
}

// The best guess of a purchase to review is not shown as its category until the user confirms it.
export function classificationLabel({
  category,
  classificationStatus,
}: TransactionResponse): string {
  if (classificationStatus === 'needs_review') {
    return NEEDS_REVIEW_LABEL;
  }
  return category?.name ?? UNCLASSIFIED_LABEL;
}
