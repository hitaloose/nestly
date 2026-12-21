import {
  TransactionCategoryResponse,
  TransactionListResponse,
  TransactionResponse,
} from '@nestly/shared';
import { Category } from '../../categories/domain/category';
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

export function toTransactionResponse(item: MonthTransactionItem): TransactionResponse {
  const { transaction, account, category, suggestedCategories } = item;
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
    category: category ? toCategoryResponse(category) : null,
    classificationStatus: transaction.classificationStatus,
    suggestedCategories: suggestedCategories.map(toCategoryResponse),
    ignored: transaction.ignored,
  };
}

function toCategoryResponse(category: Category): TransactionCategoryResponse {
  return { id: category.id, name: category.name.value, color: category.color.value };
}
