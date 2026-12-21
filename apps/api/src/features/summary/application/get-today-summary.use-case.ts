import { Inject, Injectable } from '@nestjs/common';
import { APP_TIME_ZONE, YearMonth } from '@nestly/shared';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { Money } from '../../../shared/domain/money';
import { GetMonthBudgetUseCase } from '../../budget/application/get-month-budget.use-case';
import { CategoryBudgetRow, MonthBudget } from '../../budget/domain/month-budget';
import { Category } from '../../categories/domain/category';
import {
  ListMonthTransactionsUseCase,
  MonthTransactionItem,
} from '../../transactions/application/list-month-transactions.use-case';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { sumTransactionAmounts } from '../../transactions/domain/sum-transaction-amounts';
import { Allowance, allowanceOf } from '../domain/category-allowance';
import { sortByLimitUsage } from '../domain/limit-usage';

/** Today can still be spent on, so it counts as one more day. */
const TODAY = 1;

export interface DaySpending {
  date: CalendarDate;
  total: Money;
  /** Newest first. */
  items: MonthTransactionItem[];
}

export interface MonthOutlook {
  month: YearMonth;
  spent: Money;
  planned: Money;
  free: Money;
  daysLeft: number;
}

/** A budget row with a limit, and what can still be spent on it. */
export interface CategoryAllowance {
  row: CategoryBudgetRow<Category>;
  allowance: Allowance;
}

export interface TodaySummary {
  today: DaySpending;
  yesterday: DaySpending;
  month: MonthOutlook;
  /** Every category with a limit: over it first, then by the share used. */
  limits: CategoryAllowance[];
}

/** What the Hoje screen shows; the daily Telegram message is meant to reuse it. */
@Injectable()
export class GetTodaySummaryUseCase {
  constructor(
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly listMonthTransactions: ListMonthTransactionsUseCase,
    private readonly getMonthBudget: GetMonthBudgetUseCase,
  ) {}

  async execute(): Promise<TodaySummary> {
    const today = CalendarDate.fromInstant(this.clock.now(), APP_TIME_ZONE);
    const [todaySpending, yesterdaySpending, budget] = await Promise.all([
      this.findDaySpending(today),
      this.findDaySpending(today.previousDay()),
      this.getMonthBudget.execute(today.yearMonth),
    ]);
    return {
      today: todaySpending,
      yesterday: yesterdaySpending,
      month: toMonthOutlook(today, budget),
      limits: toCategoryAllowances(today, budget),
    };
  }

  private async findDaySpending(date: CalendarDate): Promise<DaySpending> {
    const { items } = await this.listMonthTransactions.execute(date.yearMonth);
    const dayItems = items.filter((item) => item.transaction.facts.occurredOn.equals(date));
    return {
      date,
      total: sumTransactionAmounts(dayItems.map((item) => item.transaction)),
      items: dayItems,
    };
  }
}

function toCategoryAllowances(
  today: CalendarDate,
  budget: MonthBudget<Category>,
): CategoryAllowance[] {
  const daysToSpend = today.daysLeftInMonth() + TODAY;
  return sortByLimitUsage(budget.limited).map((row) => ({
    row,
    allowance: allowanceOf({ limit: row.limit ?? Money.zero(), spent: row.spent }, daysToSpend),
  }));
}

function toMonthOutlook(today: CalendarDate, budget: MonthBudget<Category>): MonthOutlook {
  return {
    month: today.yearMonth,
    spent: budget.spent,
    planned: budget.planned,
    free: budget.free,
    daysLeft: today.daysLeftInMonth(),
  };
}
