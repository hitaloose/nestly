import { TransactionListResponse, TransactionResponse } from '@nestly/shared';
import {
  MonthTransactionItem,
  MonthTransactions,
} from '../application/list-month-transactions.use-case';

export function toTransactionListResponse(month: MonthTransactions): TransactionListResponse {
  return {
    month: month.month.toString(),
    totalCents: month.total.cents,
    count: month.items.length,
    transactions: month.items.map(toTransactionResponse),
  };
}

function toTransactionResponse(item: MonthTransactionItem): TransactionResponse {
  const { transaction, account, category } = item;
  const { facts } = transaction;
  return {
    id: transaction.id,
    displayName: transaction.displayName,
    amountCents: facts.amount.cents,
    occurredOn: facts.occurredOn.value,
    institution: account.institution,
    accountKind: account.kind,
    installment: facts.installment
      ? { number: facts.installment.number, total: facts.installment.total }
      : null,
    category: category
      ? { id: category.id, name: category.name.value, color: category.color.value }
      : null,
    classificationStatus: transaction.classificationStatus,
  };
}
