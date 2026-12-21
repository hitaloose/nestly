import {
  CategoryAllowanceResponse,
  DaySpendingResponse,
  MonthOutlookResponse,
  TodaySummaryResponse,
} from '@nestly/shared';
import { toCategoryBudgetResponse } from '../../budget/presentation/month-budget.presenter';
import { toTransactionResponse } from '../../transactions/presentation/transaction.presenter';
import {
  CategoryAllowance,
  DaySpending,
  MonthOutlook,
  TodaySummary,
} from '../application/get-today-summary.use-case';

export function toTodaySummaryResponse(summary: TodaySummary): TodaySummaryResponse {
  return {
    today: toDaySpendingResponse(summary.today),
    yesterday: toDaySpendingResponse(summary.yesterday),
    month: toMonthOutlookResponse(summary.month),
    limits: summary.limits.map(toCategoryAllowanceResponse),
  };
}

function toCategoryAllowanceResponse({
  row,
  allowance,
}: CategoryAllowance): CategoryAllowanceResponse {
  return {
    ...toCategoryBudgetResponse(row),
    availableCents: allowance.available.cents,
    perWeekCents: allowance.perWeek.cents,
    perDayCents: allowance.perDay.cents,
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
