import { Injectable } from '@nestjs/common';
import {
  CategoryAllowance,
  GetTodaySummaryUseCase,
} from '../../../summary/application/get-today-summary.use-case';
import { CurrentMonth, MonthLimitsReader } from '../../application/ports/month-limits.reader';
import { ReportLimit } from '../../domain/daily-report';

/** Reads the month through the summary of the Hoje screen, so both show the same figures. */
@Injectable()
export class SummaryMonthLimitsReader implements MonthLimitsReader {
  constructor(private readonly getTodaySummary: GetTodaySummaryUseCase) {}

  async currentMonth(): Promise<CurrentMonth> {
    const summary = await this.getTodaySummary.execute();
    return {
      today: summary.today.date,
      month: {
        month: summary.month.month,
        spent: summary.month.spent,
        limits: summary.limits.flatMap(toReportLimit),
      },
    };
  }
}

// Every row of the summary limits has a limit, and so a status; the guard only narrows the types.
function toReportLimit({ row, allowance }: CategoryAllowance): ReportLimit[] {
  const { category, limit, spent, status } = row;
  if (!limit || !status) {
    return [];
  }
  return [{ categoryName: category.name.value, limit, spent, status, ...allowance }];
}
