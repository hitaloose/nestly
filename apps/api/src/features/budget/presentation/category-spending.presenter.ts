import { CategorySpendingResponse } from '@nestly/shared';
import { toMonthlyEntryResponse } from '../../recurring/presentation/monthly-entry.presenter';
import { toTransactionResponse } from '../../transactions/presentation/transaction.presenter';
import { CategorySpendingDetail } from '../application/get-category-spending.use-case';
import { toBudgetCategoryResponse } from './month-budget.presenter';

export function toCategorySpendingResponse(
  spending: CategorySpendingDetail,
): CategorySpendingResponse {
  return {
    month: spending.month.toString(),
    category: spending.category && toBudgetCategoryResponse(spending.category),
    limitCents: spending.limit?.cents ?? null,
    spentCents: spending.spent.cents,
    status: spending.status,
    purchases: spending.purchases.map(toTransactionResponse),
    bills: spending.bills.map(toMonthlyEntryResponse),
  };
}
