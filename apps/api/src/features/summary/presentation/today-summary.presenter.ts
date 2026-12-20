import { DaySpendingResponse, MonthOutlookResponse, TodaySummaryResponse } from '@nestly/shared';
import { toCategoryBudgetResponse } from '../../budget/presentation/month-budget.presenter';
import { toTransactionResponse } from '../../transactions/presentation/transaction.presenter';
import { DaySpending, MonthOutlook, TodaySummary } from '../application/get-today-summary.use-case';

export function toTodaySummaryResponse(summary: TodaySummary): TodaySummaryResponse {
  return {
    today: toDaySpendingResponse(summary.today),
    yesterday: toDaySpendingResponse(summary.yesterday),
    month: toMonthOutlookResponse(summary.month),
    nearLimit: summary.nearLimit.map(toCategoryBudgetResponse),
  };
}

function toDaySpendingResponse(day: DaySpending): DaySpendingResponse {
  return {
    date: day.date.value,
    totalCents: day.total.cents,
    transactions: day.items.map(toTransactionResponse),
  };
}

function toMonthOutlookResponse(outlook: MonthOutlook): MonthOutlookResponse {
  return {
    month: outlook.month.toString(),
    spentCents: outlook.spent.cents,
    plannedCents: outlook.planned.cents,
    freeCents: outlook.free.cents,
    daysLeft: outlook.daysLeft,
  };
}
