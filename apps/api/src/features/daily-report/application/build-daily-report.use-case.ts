import { Inject, Injectable } from '@nestjs/common';
import { DailyReport } from '../domain/daily-report';
import { newPurchasesOf } from '../domain/new-purchases';
import { FORECAST_MONTHS_READER, ForecastMonthsReader } from './ports/forecast-months.reader';
import { MONTH_LIMITS_READER, MonthLimitsReader } from './ports/month-limits.reader';
import { SYNCED_PURCHASES_READER, SyncedPurchasesReader } from './ports/synced-purchases.reader';

/** The months after the current one that the report shows. */
export const REPORT_FORECAST_MONTH_COUNT = 3;

/** What the daily message tells: the last sync's purchases, this month and the next ones. */
@Injectable()
export class BuildDailyReportUseCase {
  constructor(
    @Inject(SYNCED_PURCHASES_READER) private readonly syncedPurchases: SyncedPurchasesReader,
    @Inject(MONTH_LIMITS_READER) private readonly monthLimits: MonthLimitsReader,
    @Inject(FORECAST_MONTHS_READER) private readonly forecastMonths: ForecastMonthsReader,
  ) {}

  async execute(): Promise<DailyReport> {
    const [lastSync, current, nextMonths] = await Promise.all([
      this.syncedPurchases.lastSync(),
      this.monthLimits.currentMonth(),
      this.forecastMonths.nextMonths(REPORT_FORECAST_MONTH_COUNT),
    ]);
    return {
      today: current.today,
      newPurchases: newPurchasesOf(lastSync.purchases, lastSync.syncedAt),
      month: current.month,
      nextMonths,
    };
  }
}
